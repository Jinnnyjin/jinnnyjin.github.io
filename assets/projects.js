// 프로젝트 상세: 모든 프로젝트가 같은 틀을 따른다. null·빈 배열·캡션만 있는 이미지는 페이지에 표시하지 않는다.
const projects = {
 "nomorepotion": {
  "title": "NoMorePotion",
  "facts": [
   [
    "유형",
    "팀 프로젝트 (4인)"
   ],
   [
    "장르",
    "미드코어 생존 액션 (싱글 · 협동 멀티플레이)"
   ],
   [
    "기간",
    "2026.11.02 – 진행 중 (5주)"
   ],
   [
    "역할",
    "부팀장, 멀티 세션 동기화 · 네트워크 흐름, 공용 시스템(오브젝트 풀링 · 타이머), 싱글 세이브/로드, UI"
   ],
   [
    "환경",
    "Unity 6000.3.6f1, Photon PUN2, Firebase (Auth / Realtime Database), UniTask, R3"
   ]
  ],
  "oneline": "무엇이든 합치면 포션이 되는 저주받은 세계에서, 낮에는 재료를 모아 포션을 만들고 밤에는 몰려오는 몬스터로부터 마을을 지키는 생존 액션 게임",
  "scope": [
   "네트워크 오브젝트 풀링 · 풀 반납 토큰",
   "게임 시간 동기화 · 게임 시간 기반 타이머",
   "마왕성 투표 · 단계 동기화",
   "싱글 세이브/로드",
   "네트워크 흐름(로그인 · 로비 · 대기실 · 채팅)",
   "랭킹",
   "아웃게임/인게임 UI"
  ],
  "designs": [
   {
    "what": "네트워크 오브젝트 풀링 (Photon 생성기 교체 · 풀 반납 토큰)",
    "desc": [
     "Photon으로 생성 · 파괴하는 네트워크 오브젝트(밤 웨이브 몬스터)를 **모든 클라이언트가 각자의 풀에서 재사용**하는 팀 공용 시스템"
    ],
    "req": [
     "[R1] 밤 웨이브처럼 몬스터가 한꺼번에 생겨도 모든 클라이언트에서 **매번 생성 · 파괴하지 않고 재사용**",
     "[R2] 몬스터를 만드는 쪽은 **멀티 · 단독 실행 · 풀 사용 여부를 몰라도** 같은 호출 하나로 생성",
     "[R3] 풀을 쓰지 않는 기존 생성(플레이어 · 포션)은 **그대로 동작**",
     "[R4] 풀 오브젝트가 반납되면 **그 사용분의 예약 · 비동기 작업이 같이 취소** (재사용 중인 오브젝트에 옛 예약이 실행되지 않음)"
    ],
    "choice": [
     [
      "풀을 따로 부르는 대신 **Photon 생성 경로 자체에 풀을 끼워 넣음**",
      [
       "Photon 생성 함수를 그대로 쓰면 기본 생성기가 모든 클라이언트에서 매번 새로 만들고 파괴함 (R1을 만족하지 못함)",
       "Photon의 생성기 자리를 직접 만든 어댑터로 교체 → Photon이 생성 · 파괴할 때 **모든 클라이언트에서 각자 어댑터가 호출**되어 자기 풀에서 꺼내고 반납"
      ]
     ],
     [
      "호출하는 쪽에서 분기하는 대신 **생성 · 반납 창구 하나**",
      [
       "방 안 / 방 밖, 방장 / 클라이언트 분기를 몬스터 생성 코드마다 쓰면 몬스터 코드가 네트워크 상태를 알아야 함 (R2를 만족하지 못함)",
       "분기는 미리 생성 · 생성 · 반납 세 함수 안에만 둠"
      ]
     ],
     [
      "오브젝트 파괴 시 취소 대신 **사용분마다 새 취소 토큰**",
      [
       "파괴될 때 취소되는 기존 방식은 풀 오브젝트에 맞지 않음: 반납돼도 파괴되지 않아 **예약 · 반복 공격이 반납 뒤에도 남음** → 다음 사용분에 영향을 줄 수 있음 (R4를 만족하지 못함)",
       "풀에서 꺼낼 때마다 새 토큰을 만들고 반납 · 파괴 시 취소 → ‘이번 사용분’이 끝나면 예약과 비동기 작업이 같이 끊김"
      ]
     ]
    ],
    "impl": [
     "첫 씬 로드 전에 자동 실행되는 함수로 생성기를 교체 → 씬 배치나 호출 순서에 의존하지 않음",
     "이름 → 프리팹 등록부: Photon은 프리팹을 이름으로 찾으므로 풀 사용(몬스터) / 미사용(플레이어 · 포션)으로 나눠 등록. 등록이 없으면 리소스 폴더(Resources)에서 찾아 저장",
     [
      "꺼진 상태로 넘기기: Photon은 네트워크 ID를 넣은 **뒤에** 오브젝트를 켜므로, 어댑터는 꺼진 채로 돌려줘야 함",
      [
       "풀 대상: 풀에서 켜지 않고 꺼냄",
       "풀 미대상: 원본 프리팹을 잠깐 끄고 복제 → 복제본이 꺼진 채로 생성 (에디터에서 프리팹이 수정된 것으로 표시되지 않게 되돌림)",
       "켜진 뒤 Photon 생성 완료 알림에서 ‘풀에서 꺼냄’ 알림을 보냄 → 네트워크 ID가 있는 상태에서 초기화"
      ]
     ],
     [
      "생성 · 반납 창구",
      [
       "미리 생성(모든 클라이언트): 풀 등록 + 미리 만들어 둠 → 방장의 생성 주문이 와도 끊김 없음",
       "생성: 방 안이면 방장만 방 소유 오브젝트로 생성, 방 밖이면 로컬 풀에서 꺼냄",
       "반납: 네트워크 오브젝트는 방장만 파괴 요청 → 모든 클라이언트에서 각자 풀에 반납"
      ]
     ],
     [
      "풀 반납 토큰",
      [
       "꺼낼 때 새 토큰을 먼저 만든 뒤 ‘풀에서 꺼냄’ 알림 → 초기화 코드에서 바로 토큰을 쓸 수 있음",
       "반납 · 파괴 시 토큰 취소, 보관 중에는 이미 취소된 토큰을 돌려줌 → 반납된 오브젝트로 예약을 걸면 바로 취소",
       "게임 시간 예약과 비동기 대기(UniTask)에 같은 토큰을 넘겨 한 번에 끊음"
      ]
     ]
    ],
    "result": [
     "[R1] 밤마다 몬스터가 몰려 나와도 모든 클라이언트에서 생성 · 파괴 대신 **풀 재사용**",
     "[R1] 몬스터 1마리 생성 시 메모리 할당 **55.4 KB → 4.9 KB** (약 1/11, Unity Profiler 측정)",
     "[R2] 몬스터 생성 코드는 **생성 호출 한 줄** → 방 안 / 방 밖, 풀 사용 여부를 몰라도 됨",
     "[R3] 등록하지 않은 프리팹은 리소스 폴더에서 찾음 → 기존 Photon 생성 방식과 같게 동작",
     "[R4] 팀원의 포션 코드(수명 종료 반납 예약 · 반복 공격)에 적용 → **반납 뒤 남던 예약 · 반복 공격을 반납과 함께 정리**, 재사용 때 남던 값(수명 누적, 공격 횟수)도 초기화 (커밋 12f39ed)"
    ],
    "limit": [
     "오브젝트 상태(체력 · 타겟 · 사망)는 동기화하지 않음 → 각 스크립트에서 방장 기준 동기화 필요",
     "Photon이 이름으로 찾기 때문에 프리팹 이름이 겹치면 안 되고, 부모를 지정할 수 없음(씬 최상위에 생성)",
     "풀 경로에서는 초기화 순서가 달라짐 → 트러블 슈팅 3"
    ],
    "code": [
     {
      "title": "자동 설치 · 꺼진 채로 생성",
      "file": "PhotonPoolAdapter.cs",
      "lines": [
       [
        22,
        97
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Pool/PhotonPoolAdapter.cs#L22-L97"
      ],
      "code": "[RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.BeforeSceneLoad)]\nprivate static void Install()\n{\n    PhotonNetwork.PrefabPool = new PhotonPoolAdapter();\n}\n\npublic GameObject Instantiate(string prefabId, Vector3 position, Quaternion rotation)\n{\n    // 등록된 곳에 있는지부터 확인, 없으면 Resources에서 찾아서 저장\n    if (!prefabs.TryGetValue(prefabId, out GameObject prefab))\n    {\n        prefab = Resources.Load<GameObject>(prefabId);\n        if (prefab != null)\n            prefabs[prefabId] = prefab;\n    }\n\n    if (prefab == null)\n    {\n        Debug.LogError($\"[PhotonPoolAdapter] 프리팹 없음: {prefabId}\");\n        return null;\n    }\n\n    // 풀 대상 -> PoolManager에서 꺼진 채로 꺼내기 (켜거나 viewId는 포톤)\n    if (pooledNames.Contains(prefabId) && PoolManager.Instance != null)\n        return PoolManager.Instance.Rent(prefab, position, rotation);\n\n    // 풀 대상이 아니라면 -> 프리팹을 잠시 끄고 복제해야 복제본이 꺼진채로 옴\n#if UNITY_EDITOR\n    bool wasDirty = UnityEditor.EditorUtility.IsDirty(prefab);\n#endif\n    bool wasActive = prefab.activeSelf;\n    if (wasActive)\n        prefab.SetActive(false);\n\n    GameObject instance = Object.Instantiate(prefab, position, rotation);\n\n    if (wasActive)\n        prefab.SetActive(true);\n#if UNITY_EDITOR\n    if (!wasDirty)\n        UnityEditor.EditorUtility.ClearDirty(prefab);   // 원래 깨끗했으면 다시 깨끗하게\n#endif\n\n    return instance;\n}\n\npublic void Destroy(GameObject gameObject)\n{\n    if (gameObject.TryGetComponent(out PooledObject pooled) && PoolManager.Instance != null)\n        PoolManager.Instance.Release(gameObject);\n    else\n        Object.Destroy(gameObject);\n}"
     },
     {
      "title": "생성 · 반납 창구",
      "file": "NetPool.cs",
      "lines": [
       [
        45,
        90
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Pool/NetPool.cs#L45-L90"
      ],
      "code": "public static GameObject Spawn(GameObject prefab, Vector3 position, Quaternion rotation)\n{\n    if (!PhotonNetwork.InRoom)\n    {\n        PoolManager pool = PoolManager.Instance;\n        return pool != null ? pool.Get(prefab, position, rotation) : null;\n    }\n\n    if (!PhotonNetwork.IsMasterClient)\n    {\n        Debug.LogWarning(\"[NetPool] MasterClient가 아님, 스폰 불가\");\n        return null;\n    }\n\n    return PhotonNetwork.InstantiateRoomObject(prefab.name, position, rotation);\n}\n\npublic static void Despawn(GameObject target)\n{\n    if (target == null) return;\n\n    // 포톤으로 만든 오브젝트인가\n    bool isNetworked = PhotonNetwork.InRoom && target.TryGetComponent(out PhotonView view) && view.InstantiationId > 0;\n\n    if (isNetworked)\n    {\n        if (PhotonNetwork.IsMasterClient)\n            PhotonNetwork.Destroy(target);   // 모든 클라이언트에서 어댑터 Destroy → 반납\n        return;\n    }\n\n    if (PoolManager.Instance != null)\n        PoolManager.Instance.Release(target);\n}"
     },
     {
      "title": "사용분마다 새 토큰 · 반납 시 취소",
      "file": "PooledObject.cs",
      "lines": [
       [
        16,
        20
       ],
       [
        37,
        53
       ],
       [
        55,
        71
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Pool/PooledObject.cs#L16-L20",
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Pool/PooledObject.cs#L37-L53",
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Pool/PooledObject.cs#L55-L71"
      ],
      "code": "/// 이번 사용분 토큰. 반납되거나 파괴되면 취소됨 (꺼낼 때마다 새로 만듦)\n/// 보관 중(IsInPool)에는 이미 취소된 토큰을 돌려줌\npublic CancellationToken ReleaseToken => useCts != null ? useCts.Token : CancelledToken;\n\npublic void NotifyGet()\n{\n    IsInPool = false;\n    useCts = new CancellationTokenSource(); // OnGetFromPool에서 ReleaseToken을 쓸 수 있게 알림보다 먼저\n    ...\n}\n\npublic void NotifyRelease()\n{\n    IsInPool = true;\n    CancelUse(); // 이번 사용분 예약·UniTask 먼저 정리 → 재사용된 뒤에 옛 예약이 실행되지 않음\n    ...\n}"
     },
     {
      "title": "반납 토큰 도입 커밋 (포션 반납 예약에 적용)",
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/12f39ede"
      ],
      "note": "커밋 12f39ed · 타이머에 취소 토큰 연결 추가, 풀 오브젝트에 반납 토큰 추가, 팀원의 포션 코드(PotionDetector · PotionMover)에 적용",
      "code": "// 수정 전: 예약에 취소 수단이 없음 → 반납돼도 예약이 남아 재사용된 오브젝트에 영향을 줄 수 있음\nTimeManager.Instance.Schedule(lifetime, () =>\n{\n    ...\n});\n\n// 수정 후: 이번 사용분 토큰 → 먼저 반납되거나 파괴되면 예약 취소\nTimeManager.Instance.Schedule(releaseDelay, () =>\n{\n    if (PoolManager.Instance == null) // 씬 종료 등으로 PoolManager가 먼저 사라진 경우\n        return;\n    ...\n}, PoolManager.GetReleaseToken(gameObject));\n\n// 반복 공격 대기도 같은 토큰으로 → 반납되면 반복 공격 중단\nbool cancelled = await UniTask.Delay(TimeSpan.FromSeconds(nextAttackDelay),\n        cancellationToken: PoolManager.GetReleaseToken(gameObject))\n    .SuppressCancellationThrow();\nif (cancelled)\n    return;"
     }
    ],
    "imgs": [
     {
      "src": "img/nomorepotion/pool-profiler.webp",
      "cap": "몬스터 1마리를 생성한 프레임의 메모리 할당 (Unity Profiler): 풀 없이 생성 55.4 KB → 풀에서 꺼냄 4.9 KB",
      "w": 859,
      "h": 466
     }
    ]
   },
   {
    "what": "게임 시간 동기화 (방장 진행 · 예측 · 보정, 게임 시간 타이머)",
    "desc": [
     "멀티 플레이에서 **시작 · 낮밤 시간 · 결과**를 모든 화면에서 같게 맞추고, 그 게임 시간을 기준으로 작업을 예약하는 기능"
    ],
    "req": [
     "[R1] 모든 플레이어가 씬 로드를 마친 뒤 **같은 시점에 시작**",
     "[R2] 낮/밤 · 일차 · 남은 시간이 **모든 화면에서 같게** 보이되, 값을 매 프레임 보내지 않음",
     "[R3] 클리어/패배 · 플레이 시간 · 일차가 **모든 결과창에 같게** 표시됨",
     "[R4] 게임 시계가 멈추면 **예약도 멈추고**, 다시 돌 때 밀린 예약이 한꺼번에 실행되지 않음",
     "[R5] 예약이 많아도 매 프레임 확인 비용이 **예약 수에 비례하지 않음**"
    ],
    "choice": [
     [
      "각자 판단하는 대신 **진행 · 판정 권한을 방장 한 곳에**",
      [
       "클라이언트마다 시간을 재고 승패를 판정하면 프레임 차이 · 전송 지연 때문에 낮밤 전환 시점과 결과가 화면마다 달라질 수 있음 (R2 · R3를 만족하지 못함)",
       "시계 진행 · 낮밤 전환 · 승패 판정 · 투표 집계는 **방장만** 하고 클라이언트는 받은 값을 따라가기만 함 → 판정이 한 번만 일어나 결과가 갈리지 않음"
      ]
     ],
     [
      "앱 실행 시간 대신 **게임 시간** 기준",
      [
       "앱 실행 시간(Time.time)은 게임 시계가 멈춘 동안에도 흐름 → 다시 돌면 밀린 예약이 한꺼번에 실행됨 (R4를 만족하지 못함)",
       "시계를 가진 쪽이 게임 경과 시간을 넘겨주고 타이머는 그 값으로만 판단 → 시계가 멈추면 예약도 멈춤"
      ]
     ],
     [
      "목록을 매 프레임 훑는 대신 **최소 힙**",
      [
       "예약을 목록에 두고 매 프레임 전부 확인하면 예약 수만큼 비용이 듦 (R5를 만족하지 못함)",
       "실행 시각이 가장 이른 예약이 항상 맨 앞에 있어, 맨 앞 하나만 보고 실행할 것만 꺼냄"
      ]
     ]
    ],
    "impl": [
     [
      "시작: 전원 로드 대기",
      [
       "각자 로드가 끝나면 플레이어 속성에 ‘로드 완료’ 표시 → 방장은 전원 완료 또는 **최대 30초**까지 기다린 뒤 시계를 켜고 시작 신호 전송",
       "조작 입력은 준비 단계 동안 막고 시작 단계에 들어갈 때만 켬",
       "늦게 로드된 클라이언트는 방장에게 현재 단계 · 시간을 요청 → 방장은 그 한 사람에게만 응답"
      ]
     ],
     [
      "게임 시간: 방장 진행 + 클라이언트 예측 + 주기 보정",
      [
       "클라이언트는 화면 표시용으로만 시간을 흘리고, 낮밤 전환은 방장 메시지가 왔을 때만 반영",
       "방장은 **시작 · 정지 · 낮밤 전환 시점과 2초마다** 값 5개(일차, 낮/밤, 단계 경과, 전체 경과, 진행 여부)를 전송",
       "받을 때 보낸 시각과 현재 서버 시각의 차이만큼 경과 시간을 더해 전송 지연을 보정",
       "같은 값이 다시 와도 R3 반응형 값은 알림을 보내지 않음 → 2초마다 보정해도 낮밤 전환 처리가 **중복 실행되지 않음**"
      ]
     ],
     "결과: 방장이 기록 → 시계 정지 → 종료 단계로 전환 → 결과 전송. 클라이언트는 받은 값으로 종료 단계에 들어가고, 결과창은 기존처럼 종료 단계를 구독해 표시",
     "방장이 보내는 메시지를 받을 때는 **보낸 사람이 방장인지 먼저 확인** → 다른 사람이 보낸 진행 메시지는 무시",
     [
      "게임 시간 예약 (팀 공용)",
      [
       "최소 힙 직접 구현 (Unity가 쓰는 .NET 버전에는 우선순위 큐가 없음): 우선순위 = 실행 시각, 같으면 예약 순번",
       "매 프레임 맨 앞만 확인 O(1), 실행할 것만 꺼냄 O(log n)",
       "실행 중에 새로 걸린 예약은 **다음 프레임**에 실행 → 0초 재예약 무한 반복 방지",
       "취소: 반환값 해제(오브젝트 수명에 묶기 가능) 또는 취소 토큰 연결, 풀 오브젝트는 반납 토큰 사용",
       "사용처: 밤 웨이브 몬스터 순차 스폰 (초기에는 팀원의 포션 수명 종료 반납 · 반복 공격에도 사용)"
      ]
     ]
    ],
    "result": [
     "[R1] 전원 로드 후(최대 30초) 방장의 시작 신호 **한 번**으로 모든 화면이 함께 시작",
     "[R2] 시간 전송은 매 프레임이 아닌 **2초마다 1회 + 전환 시점**, 값 5개",
     "[R3] 승패는 방장 판정 1회로 확정되어 화면마다 결과가 갈리지 않음. 결과창 · HUD 스크립트는 **수정 0줄**로 멀티 지원 (아래 커밋 변경 내역)",
     "[R4] 시계가 멈춘 동안 예약도 멈추고, 다시 돌면 남은 시간부터 이어서 실행",
     "[R5] 매 프레임 비용은 맨 앞 확인 1회 + 실행할 예약 수만큼 → **전체 예약 수와 무관**"
    ],
    "limit": [
     "클라이언트는 낮밤 전환을 스스로 하지 않음 → 방장 메시지가 늦게 오면 남은 시간이 0초에서 잠깐 멈춰 보임. 클라이언트도 전환을 미리 표시하고 방장 값으로 확정하는 방식으로 개선 가능",
     "30초 안에 로드하지 못한 플레이어는 빼고 시작 (들어온 뒤 현재 단계를 요청해 합류)",
     "예약은 방장 쪽 메모리에서만 실행됨 → 방장이 나가면 남은 예약이 새 방장에게 넘어가지 않음. 방장 변경 알림을 받아 각 시스템이 남은 예약을 다시 거는 처리 필요",
     "예약은 저장하지 않음 → 지금은 밤 웨이브 예약이 없는 낮에만 저장해 문제없지만, 저장 시점이 바뀌면 진행 중인 예약이 사라짐"
    ],
    "code": [
     {
      "title": "전원 로드 대기 후 방장만 시작",
      "file": "GameSessionManager.cs",
      "lines": [
       [
        118,
        162
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Session/GameSessionManager.cs#L118-L162"
      ],
      "code": "private async UniTaskVoid RunStartSequence()\n{\n    if (InputManager.Instance != null)\n        InputManager.Instance.SetInputEnabled(false);\n\n    var token = this.GetCancellationTokenOnDestroy();\n    await UniTask.NextFrame(token);\n\n    if (IsEnded) return;\n    ...\n    MarkLoaded();   // PlayerProps.LOADED = true\n\n    if (GameAuthority.HasAuthority)\n    {\n        float deadline = Time.realtimeSinceStartup + loadTimeout;\n        await UniTask.WaitUntil(() => AllLoaded() || Time.realtimeSinceStartup >= deadline, cancellationToken: token);\n\n        if (TimeManager.Instance != null)\n            TimeManager.Instance.StartClock(SaveSession.Loaded?.Clock);   // 불러오기면 저장 시점부터\n\n        EnterPlaying();\n\n        if (CanSend())\n            view.RPC(nameof(RpcStart), RpcTarget.Others);\n    }\n    else\n        view.RPC(nameof(RpcRequestPhase), RpcTarget.MasterClient);\n}"
     },
     {
      "title": "시간 상태 받기 · 전송 지연 보정",
      "file": "TimeManager.cs",
      "lines": [
       [
        277,
        294
       ],
       [
        235,
        242
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Time/TimeManager.cs#L277-L294",
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Time/TimeManager.cs#L235-L242"
      ],
      "code": "[PunRPC]\nprivate void RpcApplyState(int day, int phaseValue, float elapsed, float totalElapsed, bool running, PhotonMessageInfo info)\n{\n    if (info.Sender == null || !info.Sender.IsMasterClient)\n        return;\n\n    // 보내는 동안 흐른 시간 보정\n    float lag = running ? Mathf.Max(0f, (float)(PhotonNetwork.Time - info.SentServerTime)) : 0f;\n\n    state ??= new TimeState();\n    state.DayCount = day;\n    state.Phase = (TimePhase)phaseValue;\n    state.Elapsed = Mathf.Min(elapsed + lag, currentDuration);\n    state.TotalElapsed = totalElapsed + lag;\n    isRunning = running;\n\n    SyncPublicValues(); // 같은 값이면 ReactiveProperty가 알림을 안 보내서 중복 실행 없음\n}\n\n// MasterClient가 아니라면 시간만 흘리고 낮밤 전환이나 예약실행 없음\nprivate void PredictTick(float deltaTime)\n{\n    state.Elapsed = Mathf.Min(state.Elapsed + deltaTime, currentDuration);\n    state.TotalElapsed += deltaTime;\n    remainSec.Value = Mathf.CeilToInt(currentDuration - state.Elapsed);\n}"
     },
     {
      "title": "게임 시간 예약 실행 (최소 힙)",
      "file": "TimerScheduler.cs",
      "lines": [
       [
        28,
        75
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Time/TimerScheduler.cs#L28-L75"
      ],
      "code": "public TimerJob Schedule(float now, float delay, Action callback, CancellationToken cancellationToken)\n{\n    if (callback == null)\n        throw new ArgumentNullException(nameof(callback));\n\n    if (delay < 0)\n        delay = 0;\n\n    TimerJob job = new TimerJob(callback);\n    TimerPriority priority = new TimerPriority { DueTime = now + delay, Seq = nextSeq };\n    nextSeq++;\n\n    heap.Enqueue(job, priority);\n    job.LinkToken(cancellationToken);   // 이미 취소된 토큰이면 즉시 취소\n\n    return job;\n}\n\npublic void Tick(float now)\n{\n    // 이번 Tick 도중(콜백 안에서) 새로 예약된 작업은 다음 Tick에 실행\n    long seqLimit = nextSeq;\n\n    while (heap.TryPeek(out TimerJob job, out TimerPriority priority)\n           && priority.DueTime <= now\n           && priority.Seq < seqLimit)\n    {\n        heap.Dequeue();\n        job.ReleaseToken(); // 힙에서 빠졌으니 토큰 연결 해제\n\n        if (job.IsCancelled) continue;\n\n        try { job.Callback(); }\n        catch (Exception e) { Debug.LogException(e); }\n    }\n}"
     },
     {
      "title": "멀티 동기화 커밋: 결과창 · HUD 변경 없음",
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/8bd7a23f"
      ],
      "note": "결과 동기화 커밋 8bd7a23 · 시간(ea2743b) · 시작(798e14e) 동기화 커밋도 바뀐 스크립트는 각각 시간 관리자 · 세션 관리자 하나뿐",
      "code": "// 커밋별로 바뀐 스크립트 (+추가 / -삭제)\nea2743b  타임매니저 멀티 동기화\n    TimeManager.cs           | 76 ++++-\n\n798e14e  판 시작 동기화\n    GameSessionManager.cs    | 133 ++++--\n\n8bd7a23  게임 종료 결과 동기화\n    GameSessionManager.cs    | 41 +++\n    RankingService.cs        | 1 +      (랭킹은 방장만 등록)\n\n// 결과창(GameResultPopupUI) · HUD 스크립트: 변경 없음\n// → 종료 단계(Phase == Ended)를 구독하던 기존 구조 그대로 멀티에서 동작"
     }
    ],
    "imgs": [
     {
      "src": "img/nomorepotion/time-sync.webp",
      "cap": "왼쪽 타 플레이어 / 오른쪽 방장: 남은 시간이 같게 흐르고, 방장이 밤으로 전환하면 타 플레이어 화면도 함께 바뀜",
      "w": 1024,
      "h": 429,
      "still": "img/nomorepotion/time-sync-still.webp"
     },
     {
      "src": "img/nomorepotion/result-sync.webp",
      "cap": "두 화면의 결과창: 총 플레이 타임 · 생존 일차가 같음 (랭킹 안내는 랭킹을 등록하는 방장 화면에만 표시)",
      "w": 1600,
      "h": 479
     }
    ]
   },
   {
    "what": "마왕성 투표 · 단계 동기화",
    "desc": [
     "지역 보스를 모두 잡으면 **마왕성 이동 투표 → 텔레포트 → 집결 → 마왕전 → 귀환**까지의 단계를 모든 플레이어에게 같게 맞추는 기능"
    ],
    "req": [
     "[R1] 모든 플레이어가 **같은 단계**를 보고, 늦게 들어온 사람도 현재 단계에 맞는 화면(성문 · 집결 구역)을 봄",
     "[R2] 투표 마감 시각이 **기기마다 같음**",
     "[R3] 투표 중 반대 · 시간 초과 · 인원 변화 · 동의한 사람 사망이 생기면 투표가 닫히고 **이유가 모두에게 표시**됨",
     "[R4] **방장이 나가도** 진행이 멈추지 않음",
     "[R5] 알림은 플레이어마다 **자기 언어로** 표시"
    ],
    "choice": [
     [
      "마왕성 단계는 메시지가 아닌 **방 속성(Room Properties)에 저장**",
      [
       "단계 변경을 메시지로만 보내면 늦게 들어온 사람은 지난 메시지를 받지 못하고, 방장이 나가면 단계 값도 함께 사라짐 (R1 · R4를 만족하지 못함)",
       "방 속성은 서버에 남아 있어 늦게 들어온 사람도 현재 단계를 바로 읽고, 새 방장이 그대로 이어받음"
      ]
     ],
     [
      "각자의 로컬 시계 대신 **Photon 서버 시각**으로 마감",
      [
       "기기마다 로컬 시계와 접속 시점이 달라, ‘지금부터 15초’를 각자 재면 마감이 어긋남 (R2를 만족하지 못함)",
       "방장이 서버 시각 기준 마감 시각 하나를 정해 보내고, 모두 같은 값으로 남은 시간을 계산"
      ]
     ],
     [
      "알림 문장 대신 **알림 종류 번호**를 전송",
      [
       "방장이 만든 문장을 보내면 방장의 언어로만 보임 (R5를 만족하지 못함)",
       "종류 번호만 보내고 각자 자기 언어 데이터에서 문장을 찾아 표시"
      ]
     ]
    ],
    "impl": [
     "단계 4개: 대기 → 투표 → 마왕성 안 → 전투. 단계 값은 방장만 바꿈",
     [
      "투표",
      [
       "요청은 방장에게 보내고, 방장은 보스 처치 · 현재 단계 · 재투표 대기 시간을 확인한 뒤 투표를 열어 모두에게 알림",
       "2명 이상이면 요청한 사람은 자동 동의, 방장이 동의 수를 집계해 매번 모두에게 진행 상황 전송",
       "종료 사유 구분: 전원 동의 / 반대 / 시간 초과 / 인원 변화 / 동의한 사람 사망. 무산되면 3초 뒤 재투표 가능",
       "전원 동의 시 플레이어마다 도착 지점 번호를 보내 각자 화면을 어둡게 한 뒤 이동"
      ]
     ],
     "마왕성 안 · 집결 구역 안 여부는 각자 플레이어 속성으로 보고 → 방장이 속성 변경 알림을 받을 때마다 **‘전원 집결’ · ‘전원 귀환’ 판정**",
     "성문 · 벽 · 집결 구역은 단계 값만 보고 열고 닫음 → 늦게 들어와도 현재 단계에 맞는 모습",
     "방장이 바뀌면 새 방장이 진행 중인 투표를 닫고 집결 · 귀환을 다시 판정"
    ],
    "result": [
     "[R1] 단계가 방 속성에 남아 늦게 들어온 사람도 같은 단계와 같은 성문 상태를 봄",
     "[R2] 모든 화면이 서버 시각 기준 **같은 마감 시각**으로 남은 투표 시간을 표시",
     "[R3] 종료 사유 5가지를 구분해 모두에게 알림, 무산 후 3초 동안 재투표 요청을 막음",
     "[R4] 방장이 나가면 새 방장이 투표를 정리하고 집결 · 귀환을 다시 판정 → 단계가 멈추지 않음",
     "[R5] 알림은 종류 번호만 전송 → 같은 알림이 각자 설정한 언어로 표시"
    ],
    "limit": [
     "아직 답하지 않은 플레이어가 죽으면 답할 수 없어, 시간 초과(15초)까지 기다려야 투표가 닫힘 → 미응답자 사망도 종료 사유에 넣는 방식으로 개선 가능",
     "재투표 대기 시간은 방장 기기에만 있음 → 방장이 바뀌면 대기 시간이 초기화됨"
    ],
    "code": [
     {
      "title": "투표 시작 · 서버 시각 기준 마감",
      "file": "CastleTeleportManager.cs",
      "lines": [
       [
        235,
        260
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Castle/CastleTeleportManager.cs#L235-L260"
      ],
      "code": "[PunRPC]\nprivate void RpcRequestVote(PhotonMessageInfo info)\n{\n    if (!PhotonNetwork.IsMasterClient)\n        return;\n\n    if (!AreaBossProgress.IsAllCleared() || masterVoting || Stage != CastleStage.Ready)\n        return;\n\n    if (Time.realtimeSinceStartup < cooldownUntil)\n    {\n        photonView.RPC(nameof(RpcNotify), info.Sender, (int)SystemNoticeType.RetryLater);\n        return;\n    }\n\n    agreed.Clear();\n\n    if (PhotonNetwork.CurrentRoom.PlayerCount >= 2)\n        agreed.Add(info.Sender.ActorNumber);\n\n    voteDeadline = PhotonNetwork.ServerTimestamp + (int)(voteSec * 1000);     // ServerTimeStamp = 밀리초\n    masterVoting = true;\n    SetStage(CastleStage.Voting);   // Room CustomProperties\n    photonView.RPC(nameof(RpcOpenVote), RpcTarget.All, info.Sender.ActorNumber, voteDeadline);\n    BroadcastProgress();\n}"
     },
     {
      "title": "전원 집결 판정 · 방장 이전",
      "file": "CastleTeleportManager.cs",
      "lines": [
       [
        208,
        233
       ],
       [
        369,
        380
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Castle/CastleTeleportManager.cs#L208-L233",
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/InGame/Castle/CastleTeleportManager.cs#L369-L380"
      ],
      "code": "private void CheckGathered()\n{\n    if (!PhotonNetwork.IsMasterClient)\n        return;\n\n    if (Stage != CastleStage.InCastle)\n        return;\n\n    int inCastleCount = 0;\n    foreach (PhotonPlayer player in PhotonNetwork.PlayerList)\n    {\n        if (!PlayerProps.IsInCastle(player))\n            continue;\n\n        inCastleCount++;\n\n        if (!PlayerProps.IsInGather(player))\n            return;\n    }\n\n    if (inCastleCount == 0)\n        return;\n\n    SetStage(CastleStage.Fighting);\n    photonView.RPC(nameof(RpcNotify), RpcTarget.All, (int)SystemNoticeType.FightStarted);\n}\n\npublic override void OnMasterClientSwitched(PhotonPlayer newMasterClient)\n{\n    base.OnMasterClientSwitched(newMasterClient);\n    if (PhotonNetwork.LocalPlayer != newMasterClient)\n        return;\n\n    if (Stage == CastleStage.Voting)\n        CloseVote(VoteCloseReason.PlayerChanged);\n\n    CheckAllReturned();\n    CheckGathered();\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/nomorepotion/castle-flow.webp",
      "cap": "단계 흐름: 넘어가는 조건, 투표 무산 4가지, 방장이 바뀔 때의 처리",
      "w": 1600,
      "h": 645
     },
     {
      "src": "img/nomorepotion/castle-vote.webp",
      "cap": "투표 패널: 남은 시간 · 동의 수가 모두에게 같게 표시되고, 누군가 반대하면 이름과 함께 무산",
      "w": 944,
      "h": 240
     },
     {
      "src": "img/nomorepotion/castle-teleport.webp",
      "cap": "전원 동의 → 모두 마왕성 안으로 이동",
      "w": 1200,
      "h": 673
     },
     {
      "src": "img/nomorepotion/castle-gather.webp",
      "cap": "마왕성 안의 전원이 집결 구역에 모이면 문이 닫히고 전투 단계로 전환",
      "w": 1200,
      "h": 678
     }
    ]
   },
   {
    "what": "싱글 세이브/로드 (슬롯 · 안전한 저장 · 체크포인트)",
    "desc": [
     "싱글 플레이 **세이브 슬롯 3개**, 타이틀에서 슬롯을 골라 새 게임 / 이어하기"
    ],
    "req": [
     "[R1] 낮이 끝나기 직전 **자동 저장(체크포인트)**, 설정창에서 수동 저장, **밤에는 수동 저장 불가**",
     "[R2] 클리어하면 슬롯 삭제, 패배하면 마지막 저장 유지",
     "[R3] 저장 도중 게임이 꺼져도 **기존 세이브가 깨지지 않음**",
     "[R4] 불러온 값이 각 시스템의 **초기화에 지워지지 않음**",
     "[R5] 저장할 때 **진행 중인 인벤토리를 건드리지 않음**"
    ],
    "choice": [
     [
      "파일에 바로 덮어쓰는 대신 **임시 파일에 다 쓴 뒤 교체**",
      [
       "원본 파일에 바로 쓰다가 꺼지면 반쯤 쓴 파일만 남아 세이브가 깨짐 (R3를 만족하지 못함)",
       "임시 파일에 끝까지 쓴 뒤 파일 교체 함수(File.Replace)로 바꿔 끼움 → 쓰는 도중 꺼져도 기존 파일은 그대로"
      ]
     ],
     [
      "한 시점에 모두 복원하는 대신 **복원 시점을 나눔**",
      [
       "너무 이르면 각 시스템의 초기화가 저장값을 지우고, 너무 늦으면 맵이 이미 다른 시드로 배치됨 (R4를 만족하지 못함)",
       {
        "table": {
         "head": [
          "시점",
          "복원 항목",
          "이유"
         ],
         "rows": [
          [
           "씬 시작 직후",
           "월드 시드, 지역 보스 클리어",
           "맵 오브젝트 배치 · 보스 생성 **전에** 값이 있어야 같은 맵이 나오고 잡은 보스는 생략됨"
          ],
          [
           "시계 시작",
           "게임 시간(일차 · 낮밤 · 경과)",
           "저장한 시점부터 이어서 진행"
          ],
          [
           "게임 시작 단계 진입",
           "월드 오브젝트, 인벤토리, 수정구슬 HP",
           "각 시스템 초기화가 끝난 **뒤에** 덮어써야 저장값이 지워지지 않음"
          ]
         ]
        }
       }
      ]
     ]
    ],
    "impl": [
     [
      "저장 파일",
      [
       "Newtonsoft JSON 사용 (Unity 기본 JSON 변환은 날짜 · 시각을 저장하지 못해 교체)",
       "버전 값 확인 → 형식이 다른 세이브는 불러오지 않고 무시"
      ]
     ],
     [
      "여러 시스템 상태를 한 번에 모으기",
      [
       "시간(일차 · 낮밤 · 경과), 월드 시드, 월드 오브젝트 남은 횟수, 공유 인벤토리, 지역 보스 클리어, 수정구슬 HP",
       "월드 오브젝트 · 인벤토리는 팀원 시스템의 바이너리 스냅샷을 Base64 문자열로 감싸 JSON에 저장",
       "인벤토리는 **사본**에서 개인 인벤토리를 공용 인벤토리로 합친 뒤 저장"
      ]
     ],
     "체크포인트: 남은 시간 값을 구독해 **낮이 10초 남았을 때** 자동 저장",
     "수동 저장: 밤이면 저장하지 않고 ‘밤에는 저장 불가’ 결과를 돌려줘 설정창이 안내",
     "게임이 끝나면 결과를 보고 클리어면 슬롯 파일 삭제, 패배면 유지",
     "멀티에서는 세이브 세션을 비워 저장 · 불러오기가 동작하지 않게 제한"
    ],
    "result": [
     "[R1] 낮이 10초 남을 때마다 자동 저장, 밤에 수동 저장을 누르면 저장하지 않고 안내",
     "[R2] 클리어 시 슬롯 삭제, 패배 후 이어하면 마지막 저장(밤 직전)으로 돌아감",
     "[R3] 저장 중 강제 종료에도 **기존 세이브 파일 유지** (덜 쓴 임시 파일만 남음)",
     "[R4] 같은 시드로 같은 맵이 배치되고 잡은 보스는 다시 나오지 않음, 인벤토리 등은 초기화 뒤에 복원",
     "[R5] 개인 인벤토리 합치기는 사본에서만 → 플레이 중인 인벤토리는 그대로"
    ],
    "limit": [
     "멀티 세이브 미지원 (현재 멀티에서는 저장 기능을 끔)",
     "버전이 다르면 무시 → 업데이트 후 이전 세이브를 변환(마이그레이션)하는 처리 없음",
     "인벤토리를 합칠 때 칸이 넘치면 넘친 개수는 버림(경고 로그만) → 저장 전에 플레이어에게 알리는 처리 필요"
    ],
    "code": [
     {
      "title": "임시 파일에 쓴 뒤 교체",
      "file": "SaveStore.cs",
      "lines": [
       [
        36,
        62
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/Save/SaveStore.cs#L36-L62"
      ],
      "code": "public static bool Save(int slot, SaveData data)\n{\n    if (!IsValidSlot(slot) || data == null)\n        return false;\n\n    string path = GetPath(slot);\n    string temp = path + \".tmp\";\n\n    try\n    {\n        data.Version = SaveData.CURRENT_VERSION;\n        data.SavedAt = DateTime.Now;        // JsonUtility는 DateTime을 저장하지 못함 따라서 Newtonsoft 사용\n        File.WriteAllText(temp, JsonConvert.SerializeObject(data, Formatting.Indented));\n\n        if (File.Exists(path))\n            File.Replace(temp, path, null);\n        else\n            File.Move(temp, path);\n\n        return true;\n    }\n    catch (Exception e)\n    {\n        Debug.LogError($\"[SaveStore] {slot}번 슬롯 저장 실패 : {e.Message}\");\n        return false;\n    }\n}"
     },
     {
      "title": "복원 시점 분리 · 체크포인트 · 클리어 시 삭제",
      "file": "SaveManager.cs",
      "lines": [
       [
        39,
        90
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/Save/SaveManager.cs#L39-L90"
      ],
      "code": "private void Awake()\n{\n    ...\n    ApplySavedSeed();          // 월드 시드 (배치 전에)\n    ApplySavedBossProgress();  // 지역보스 진행도 (보스 생성 전에)\n}\n\nprivate void Start()\n{\n    GameSessionManager.Instance.Phase\n        .Where(p => p == SessionPhase.Playing)\n        .Take(1)\n        .Subscribe(_ => RestoreLoaded())   // 월드오브젝트 · 인벤토리 · 수정구슬\n        .AddTo(this);\n\n    if (TimeManager.Instance != null)\n        TimeManager.Instance.RemainSec\n            .Where(p => p == checkpointSecBeforeNight && TimeManager.Instance.Phase.CurrentValue == TimePhase.Day)\n            .Subscribe(_ => SaveCheckpoint())\n            .AddTo(this);\n\n    GameSessionManager.Instance.Phase\n        .Where(p => p == SessionPhase.Ended)\n        .Take(1)\n        .Subscribe(_ => OnSessionEnded())  // 클리어면 슬롯 삭제\n        .AddTo(this);\n}"
     },
     {
      "title": "인벤토리 사본에서 병합 후 저장",
      "file": "SaveManager.cs",
      "lines": [
       [
        299,
        320
       ]
      ],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/blob/be84e2bccc5236604683d5b8aa56ecb206cdefd1/Assets/JHJ/02%20Scripts/Save/SaveManager.cs#L299-L320"
      ],
      "code": "private string CaptureInventory()\n{\n    if (InventoryNetworkSyncManager.Instance == null)\n        return null;\n\n    TeamInventoryState live = InventoryNetworkSyncManager.Instance.State;\n    if (live == null)\n        return null;\n\n    TeamInventoryState copy = new TeamInventoryState();\n    if (!copy.TryLoadSnapshot(live.CreateSnapshot()))\n        return null;\n\n    copy.MergePersonalsIntoPack(out int lost);\n    if (lost > 0)\n        Debug.LogWarning($\"[SaveManager] 인벤토리 병합 중 개수가 넘쳐 {lost}개 버림\");\n\n    return Convert.ToBase64String(copy.CreateSnapshot());\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/nomorepotion/save-slots.webp",
      "cap": "세이브 슬롯 3개: 일차 · 저장 일시 · 플레이 시간 표시",
      "w": 1200,
      "h": 680
     },
     {
      "src": "img/nomorepotion/save-checkpoint.webp",
      "cap": "낮이 10초 남았을 때 자동 저장 (화면 알림 + 저장 로그)",
      "w": 1400,
      "h": 579
     },
     {
      "src": "img/nomorepotion/save-night-blocked.webp",
      "cap": "밤에 저장을 누르면 저장하지 않고 마지막 자동 저장 일차를 안내",
      "w": 1200,
      "h": 680
     }
    ]
   }
  ],
  "troubles": [
   {
    "title": "멀티 인게임 나가기 시 방 속성 설정 에러 (씬 동기화)",
    "s": [
     "멀티 결과창에서 나가기를 누르면 방장 화면에 **방 속성 설정이 호출되지 않았다는 에러** (SetProperties not called ... client state: Leaving)",
     "에러 없이 성공하면 **방에 남은 사람까지 아웃게임 씬으로 끌려갈** 수 있는 구조"
    ],
    "h": [
     "가설 1) 방 나가기 요청과 씬 로드의 호출 순서 문제",
     "가설 2) 나가기에 쓴 일반 씬 로드(동기화 없는 로드)도 PUN 씬 동기화에 걸림"
    ],
    "v": [
     "가설 1: 순서를 바꿔도 방 나가기 응답은 비동기라, 씬을 로드할 때는 여전히 ‘나가는 중’ 상태 → 순서만으로 해결 불가",
     [
      "가설 2: PUN 소스 확인",
      [
       "PUN은 씬이 로드될 때마다 알림을 받아 ‘현재 씬을 방 속성에 기록’ 함수를 호출",
       "이 함수는 **씬 자동 동기화가 켜져 있고, 방장이고, 방 안**이면 현재 씬 이름을 방 속성에 기록",
       "→ 동기화용 로드가 아니어도 씬이 바뀌기만 하면 방장은 새 씬을 기록하려 함"
      ]
     ],
     "원인: 방을 나가는 중인데 씬 자동 동기화가 켜져 있어, 아웃게임 씬을 로드하면 PUN이 방 속성 기록을 시도 → 보낼 수 없는 상태라 에러. 기록이 성공하면 남은 사람도 그 씬으로 이동"
    ],
    "f": [
     "나가기 시작 시 **씬 자동 동기화를 끔** → 혼자 떠나는 이동은 동기화 대상에서 제외",
     "다음 방에 들어갈 때 다시 켬 → 방장이 씬을 바꾸면 전원이 따라가는 기존 동작 유지",
     "결과: 에러 없이 나간 사람만 로비로 이동, 남은 사람은 인게임 유지"
    ],
    "limit": [
     "씬 동기화를 끄고 켜는 지점이 두 곳으로 나뉨 → 새로운 방 입장 경로가 생기면 다시 켜는 처리를 빠뜨릴 수 있음. 씬 이동을 ‘전원 이동 / 나만 이동’ 함수로 감싸 통일 필요"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "커밋 1efc6a5",
      "lines": [],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/1efc6a5755e8aa7e85a3e591815f99c4f8960c4c"
      ],
      "note": "NetworkFlowManager.cs 변경 내역으로 연결",
      "code": "// 수정 전: 씬 동기화가 켜진 채 방을 나가며 아웃게임 씬 로드\nisLeavingToLobby = true;\n\nif (!PhotonNetwork.LeaveRoom())\n{\n    isLeavingToLobby = false;\n    PhotonNetwork.Disconnect();\n}\n\nSceneManager.LoadScene(SceneNames.OUT_GAME);\n\n// 수정 후: 나갈 때 씬 동기화 끄기\nisLeavingToLobby = true;\n\n// 켜 둔 채 방장이 아웃게임 씬을 불러오면 PUN이 그 씬을 방 속성에 기록하려 함\n//  → 방을 나가는 중이라 \"SetProperties not called ... Leaving\" 에러, 성공하면 남은 사람까지 아웃게임으로 끌려감\nPhotonNetwork.AutomaticallySyncScene = false;\n\nif (!PhotonNetwork.LeaveRoom())\n{\n    isLeavingToLobby = false;\n    PhotonNetwork.Disconnect();\n}\n\nSceneManager.LoadScene(SceneNames.OUT_GAME);\n\n// 다시 켜는 곳\npublic override void OnJoinedRoom()\n{\n    PhotonNetwork.AutomaticallySyncScene = true;\n    ...\n}"
     }
    ],
    "s_imgs": [
     {
      "src": "img/nomorepotion/trouble1-error.webp",
      "cap": "방장이 나갈 때 뜬 에러: 씬 로드 이벤트 → 방 속성 기록 시도 → 나가는 중이라 전송 실패",
      "w": 1027,
      "h": 241
     },
     {
      "src": "img/nomorepotion/trouble1-flow.webp",
      "cap": "수정 전 흐름: 나가는 중(Leaving)에도 방 정보가 남아 있어 방 속성 기록 조건을 모두 통과",
      "w": 1600,
      "h": 563
     }
    ],
    "link": "https://velog.io/@jinnnyjin/UnityC-멀티-인게임에서-나갈-때-SetProperties-에러이슈PhotonPUN2"
   },
   {
    "title": "방 입장 · 생성 실패 후 로비 요청이 모두 막힘",
    "s": [
     "가득 찬 방 / 없는 방 코드로 입장에 실패한 뒤, **방 만들기 · 입장 · 빠른 입장 버튼이 전부 반응하지 않음**",
     "로비 화면은 그대로인데 방 목록도 더 이상 갱신되지 않음"
    ],
    "h": [
     "가설 1) 실패 후 앱 흐름 상태가 ‘로비’가 아닌 다른 상태로 남음",
     "가설 2) 앱 흐름 상태는 로비인데 **PUN의 실제 상태가 로비가 아님**"
    ],
    "v": [
     "가설 1: 실패 처리에서 흐름 상태를 바꾸지 않으므로 계속 ‘로비’ → 기각",
     [
      "가설 2: 실패 직후 PUN 연결 상태를 확인하면 ‘로비 입장’이 아닌 **‘마스터 서버 연결’** 상태",
      [
       "방 입장 · 생성을 요청하면 PUN은 로비를 떠나 게임 서버로 가고, 실패하면 마스터 서버로만 돌아옴 (로비에 자동으로 다시 들어가지 않음)"
      ]
     ],
     "원인: PUN이 로비 밖에 남아 로비 요청이 나가지 못하고, 로비 밖이라 방 목록 갱신도 오지 않음"
    ],
    "f": [
     "최종 실패 지점 5곳(입장 · 생성 · 빠른 입장 실패 응답 + 생성 · 빠른 입장 요청 자체 실패)에서 **로비에 다시 입장**",
     "‘마스터 서버 연결’ 상태일 때만 재입장 → 다른 상태에서 잘못 호출되지 않게",
     "결과: 실패 메시지를 띄운 뒤 로비로 복귀, 이후 요청 정상 동작"
    ],
    "limit": [
     "실패 경로마다 재입장 호출을 직접 넣음 → 새 실패 경로가 생기면 빠뜨릴 수 있음. 이후 로비 요청 전에 앱 상태와 PUN 상태를 함께 검사하는 확인 함수를 추가해, 상태가 어긋나면 요청 단계에서 막도록 보강"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "커밋 29a5822",
      "lines": [],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/29a582284e3bc7382a54c6e94b7cb01dca48f086"
      ],
      "note": "NetworkFlowManager.cs 변경 내역으로 연결",
      "code": "// 수정 전: 실패 메시지만 띄우고 마스터 서버에 남음\npublic override void OnJoinRoomFailed(short returnCode, string message)\n{\n    ...\n    RaiseError(msg);\n}\n\n// 수정 후: 최종 실패 5곳(입장·생성·빠른 입장 실패 콜백, 생성·빠른 입장 요청 실패)에서 로비 재입장\npublic override void OnJoinRoomFailed(short returnCode, string message)\n{\n    ...\n    RaiseError(msg);\n    RejoinLobby();\n}\n\n// 방 입장, 생성 요청 시 PUN이 로비에서 빠지고 실패하면 마스터 서버에만 남음 → 로비 재입장 필요\nprivate void RejoinLobby()\n{\n    if (PhotonNetwork.NetworkClientState == ClientState.ConnectedToMasterServer)\n        PhotonNetwork.JoinLobby();\n}"
     }
    ],
    "s_imgs": [
     {
      "src": "img/nomorepotion/trouble2.webp",
      "cap": "재현: 없는 방 코드로 입장 실패 → 이후 방 생성을 눌러도 반응 없음",
      "w": 1024,
      "h": 512,
      "still": "img/nomorepotion/trouble2-fail.webp"
     },
     {
      "src": "img/nomorepotion/trouble2-console.webp",
      "cap": "버튼마다 요청 무시 로그: 화면은 로비인데 Photon은 로비 밖(마스터 서버)에 남아 있음",
      "w": 766,
      "h": 294
     }
    ],
    "link": "https://velog.io/@jinnnyjin/UnityC-방-입장생성-실패-후-로비-요청이-모두-무시되는-이슈Photon-PUN2"
   },
   {
    "title": "풀에서 생성된 늑대가 'Follow' 상태를 찾지 못함 (풀 경로의 초기화 순서)",
    "s": [
     "몬스터(밤 웨이브 · 필드)를 네트워크 풀로 생성하도록 바꾼 뒤, 늑대가 **무리를 따라가는 상태(Follow)를 찾지 못하는** 오류",
     "몬스터 코드(팀원 담당)는 그대로이고 **생성 경로만** 바뀐 뒤 생김"
    ],
    "h": [
     "가설 1) 늑대 프리팹의 상태 설정 누락",
     "가설 2) 풀 경로에서 초기화 함수가 불리는 순서가 달라짐"
    ],
    "v": [
     "가설 1: 일반 생성으로 만들면 정상 동작 → 프리팹 설정 문제 아님",
     [
      "가설 2: 풀 경로 호출 순서 확인",
      [
       "어댑터가 꺼진 오브젝트 반환 → Photon이 네트워크 ID를 넣고 켬 → Photon 생성 완료 알림 → ‘풀에서 꺼냄’ 알림 → AI 시작",
       "상태 등록은 Start에 있었는데, Start는 다음 프레임 직전에야 호출됨"
      ]
     ],
     "원인: 풀 경로에서는 **AI 시작이 Start보다 먼저** 일어나, 아직 등록되지 않은 Follow 상태로 전환을 시도"
    ],
    "f": [
     "상태 등록 호출을 Start에서 **Awake 끝으로 이동** (팀원 코드 3줄 변경) → 켜지는 순간 이미 등록됨",
     "결과: 풀로 생성한 늑대도 에러 없이 AI 시작"
    ],
    "limit": [
     "원인인 풀 경로의 순서는 그대로 두고 늑대 코드만 고침 → Start에서 준비하는 다른 프리팹을 풀로 생성하면 같은 문제가 생길 수 있어, 풀 사용법에 ‘풀에서 꺼냄 알림이 Start보다 먼저 불리므로 Start에 의존하는 준비는 Awake로’를 남겨야 함"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "커밋 451f7c2",
      "lines": [],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/451f7c2a8e482ac2eb2fe47b6dbaf2d0baabd231"
      ],
      "note": "MonsterMove.cs 변경 내역으로 연결",
      "code": "// 수정 전: 상태 등록이 Start에 있음\nprivate void Awake()\n{\n    ...\n    patrolState = (MonsterPatrolState)stateGroup[MonsterState.Patrol];\n}\n\nprivate void Start()\n{\n    RegisterStates();\n}\n\n// 수정 후: Awake 끝에서 등록 → 풀 경로에서 AI가 바로 시작돼도 상태가 있음\nprivate void Awake()\n{\n    ...\n    patrolState = (MonsterPatrolState)stateGroup[MonsterState.Patrol];\n\n    RegisterStates();\n}"
     }
    ],
    "s_imgs": [
     {
      "src": "img/nomorepotion/trouble3-console.webp",
      "cap": "재현: 아래에서 위로 풀 생성 → ‘풀에서 꺼냄’ 알림 → AI 시작 → 추적(Follow) 상태를 찾지 못함. 중간에 Start 호출이 없음",
      "w": 797,
      "h": 429
     }
    ],
    "link": "https://velog.io/@jinnnyjin/UnityC-오브젝트-풀링-시-Start보다-OnPhotonInstantiate가-먼저-실행되는-이슈PhotonPUN2"
   },
   {
    "title": "알림창 강제 종료 시 DOTween IndexOutOfRangeException",
    "s": [
     "포션 조합 등으로 공유 인벤토리 알림이 한꺼번에 들어와 알림 줄이 최대 개수를 넘으면 DOTween 내부에서 **배열 범위 초과 오류**"
    ],
    "cause": [
     "맨 위 알림 줄을 강제 종료 → 토큰 취소 → UniTask가 DOTween 정리 도중에 페이드 트윈을 정리(Kill)",
     "트윈 대기의 기본 취소 동작은 ‘취소돼도 정상 완료’ → 후처리가 이어져 줄이 꺼지고, 꺼질 때 **같은 트윈을 또 정리**",
     "→ DOTween이 트윈을 정리하는 도중 같은 트윈을 다시 정리해 활성 트윈 목록이 깨짐"
    ],
    "f": [
     "트윈 대기를 **취소되면 대기도 취소**되는 옵션(KillAndCancelAwait)으로 변경 → 취소 시 후처리를 건너뜀",
     "정지 함수에서 정리 전에 트윈 참조를 먼저 비움 → 다시 들어와도 **중복 정리 없음**"
    ],
    "limit": [
     "팀원 코드 3곳(조합 · 인벤토리 연출)에도 같은 기본 취소 동작이 남아 있음 → 지금은 후처리에서 같은 트윈을 다시 정리하지 않아 증상이 없지만, 후처리가 바뀌면 같은 문제가 생길 수 있음. 취소 옵션을 팀 규칙으로 통일 필요"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "커밋 930fe89",
      "lines": [],
      "gh": [
       "https://github.com/Wanghyesung/NoMorePotion/commit/930fe892a67c52047c0cdd84200d75ff8d94f932"
      ],
      "note": "NotificationLineUI.cs 변경 내역으로 연결",
      "code": "// 수정 전\ncanceled = await fade.ToUniTask(cancellationToken: token).SuppressCancellationThrow();\n...\nfade?.Kill();\n\n// 수정 후\ncanceled = await fade.ToUniTask(TweenCancelBehaviour.KillAndCancelAwait, cancellationToken: token).SuppressCancellationThrow();\n\nif (canceled)\n    return;\n\nfade = null;   // 이미 끝난 트윈. 이후 OnDisable → Stop()에서 다시 Kill하지 않게\nOnFinished?.Invoke(this);\n...\n\nTween t = fade;\nfade = null;        // 먼저 비워서 재진입 시 같은 트윈을 또 Kill하지 않게\nt?.Kill();"
     }
    ],
    "s_imgs": [
     {
      "src": "img/nomorepotion/trouble4-console.webp",
      "cap": "알림이 몰릴 때 반복되는 배열 범위 초과 오류",
      "w": 487,
      "h": 554
     },
     {
      "src": "img/nomorepotion/trouble4-flow.webp",
      "cap": "수정 전 흐름: 트윈을 Kill하는 도중 후처리가 이어져 같은 트윈을 다시 Kill",
      "w": 1600,
      "h": 662
     }
    ],
    "link": "https://velog.io/@jinnnyjin/UnityC-UniTask로-DOTween-대기-취소-시-같은-트윈을-두-번-Kill하는-IndexOutOfRange-이슈"
   }
  ],
  "retro": null,
  "links": [
   [
    "GitHub",
    "https://github.com/Wanghyesung/NoMorePotion"
   ],
   [
    "YouTube 플레이 영상",
    "https://www.youtube.com/watch?v=lpqhrr2Qu8g"
   ]
  ],
  "video": "lpqhrr2Qu8g",
  "role": "부팀장 · 멀티 동기화 · 세이브/로드",
  "pdf": "pdf/nomorepotion.pdf",
  "kind": "Unity",
  "tags": [
   "C#",
   "Photon PUN2",
   "Firebase",
   "UniTask",
   "R3"
  ],
  "cardMeta": "팀 4인 · 부팀장 · 2026.11 – 진행 중 (5주)",
  "cardRole": "네트워크 흐름 · 멀티 동기화 · 세이브/로드 · UI",
  "cardScope": [
   "타이틀부터 게임 시작까지: 로그인 · 로비 · 방 생성 · 대기실 UI와 로직",
   "멀티 동기화: 네트워크 오브젝트 풀링 · 게임 시간 동기화",
   "싱글 세이브/로드"
  ],
  "thumb": "img/nomorepotion/card.webp",
  "hero": {
   "src": "img/nomorepotion/card.webp",
   "cap": "NoMorePotion 키 아트"
  }
 },
 "dungeon": {
  "title": "DungeonAdventure",
  "hero": "프로젝트 대표 이미지",
  "facts": [
   [
    "유형",
    "개인 프로젝트 (1인)"
   ],
   [
    "장르",
    "2D 탑다운 로그라이크"
   ],
   [
    "기간",
    "2026.08.27 – 09.10 (2주), 1차 수정 09.14 – 09.17"
   ],
   [
    "역할",
    "전체 설계·구현"
   ],
   [
    "환경",
    "Unity 6000.3.6f1, Visual Studio 2026"
   ]
  ],
  "oneline": "매 판 새로 생성되는 던전과, 몬스터 수가 늘어도 경로 계산 비용이 늘지 않는 추적 AI를 1인으로 설계·구현한 로그라이크",
  "scope": [
   "몬스터 추적: 다익스트라 거리장",
   "절차적 던전 생성: 랜덤 워크 + BFS",
   "SO 이벤트 채널(옵저버 패턴)",
   "UI 시스템: 인벤토리·설정 패널",
   "오브젝트 풀링과 재시작 정리"
  ],
  "designs": [
   {
    "what": "몬스터 추적 (다익스트라 거리장)",
    "link": "https://velog.io/@jinnnyjin/UnityC%EB%AA%AC%EC%8A%A4%ED%84%B0-%EC%B6%94%EC%A0%81%EC%9A%A9-%EB%8B%A4%EC%9D%B5%EC%8A%A4%ED%8A%B8%EB%9D%BC-%EA%B1%B0%EB%A6%AC%EC%9E%A5-%EA%B3%84%EC%82%B0%EC%8B%9C%EC%A0%90-%EC%B5%9C%EC%A0%81%ED%99%94",
    "desc": [
     "방 안의 몬스터가 벽과 거친 지형을 피해 **지형을 따라** 플레이어를 쫓아가는 추적 AI"
    ],
    "req": [
     "[R1] 몬스터가 **벽을 돌아가고**, 이동이 느린 **거친 지형(이동 비용 3)은 피해서** 플레이어를 쫓아감",
     "[R2] 몬스터 수가 늘어도 **경로 계산 비용은 늘지 않음**",
     "[R3] 경로를 자주 다시 계산해도 **메모리 할당이 생기지 않음** (가비지 컬렉션으로 인한 끊김 방지)"
    ],
    "choice": [
     [
      "몬스터마다 A*를 돌리는 대신, **플레이어 기준 거리표를 한 번만 계산해 공유**",
      [
       "A*는 몬스터 한 마리마다 따로 계산해야 해서, 몬스터 수만큼 계산 비용이 늘어남 (R2를 만족하지 못함)",
       "쫓는 대상은 플레이어 하나뿐이므로, 플레이어 위치에서 한 번만 계산해 방의 모든 칸에 ‘플레이어까지 거리’를 적은 표(거리장)를 만들면 모든 몬스터가 같은 표를 씀"
      ]
     ],
     [
      "BFS가 아닌 **다익스트라**",
      [
       "BFS는 지나간 칸 수만 세므로 거친 지형을 일반 칸과 똑같이 취급함",
       "일반 칸 1 · 거친 지형 3 · 벽은 통과 불가처럼 칸마다 비용이 달라, **이동 비용의 합**으로 최단 거리를 구해야 R1을 만족"
      ]
     ]
    ],
    "impl": [
     "다익스트라에 필요한 우선순위 큐를 이진 힙으로 **직접 구현** (Unity가 쓰는 .NET 버전에는 기본 제공되지 않음)",
     "몬스터 이동: 지금 서 있는 칸의 상하좌우 중 **거리값이 가장 작은 칸** 쪽으로 이동 → 몬스터는 표를 읽기만 하고 경로 계산은 하지 않음",
     [
      "재계산 줄이기",
      [
       "플레이어가 **다른 칸으로 옮겼고** 방에 **몬스터가 남아 있을 때만** 다시 계산",
       "계산에 쓰는 거리 · 방문 배열과 큐를 방마다 한 번만 만들고 재사용"
      ]
     ]
    ],
    "result": [
     "[R1] 몬스터가 벽을 돌아가고 거친 지형을 우회하는 경로로 플레이어를 추적",
     "[R2] 몬스터 수와 관계없이 경로 계산은 **물리 업데이트 한 번에 최대 1회**",
     "[R2] 재계산 횟수: **초당 50회 → 약 3회** (매 물리 업데이트마다 → 플레이어가 칸을 옮기고 몬스터가 남아 있을 때만)",
     "[R3] 재계산 1회 **0.13ms**, 메모리 할당 **0 B** (Unity Profiler 측정)"
    ],
    "code": [
     {
      "title": "거리장 계산",
      "file": "RoomTileGrid.cs",
      "lines": [
       [
        128,
        190
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Generation/RoomTileGrid.cs#L128-L190"
      ],
      "code": "// 재계산마다 새로 할당하지 않고 재사용하는 버퍼 (방 하나당 한 번만 할당됨)\nprivate int[,] distancesBuffer;\nprivate bool[,] visitedBuffer;\nprivate readonly MinHeap<Vector2Int> heapBuffer = new MinHeap<Vector2Int>();\n\n// Dijkstra 알고리즘\npublic int[,] ComputeDistanceField(Vector2Int fromPos)\n{\n    if (distancesBuffer == null)\n    {\n        distancesBuffer = new int[Width, Height];\n        visitedBuffer = new bool[Width, Height];\n    }\n\n    // 거리 초기화 -> 무한대로\n    for (int x = 0; x < Width; x++)\n    {\n        for (int y = 0; y < Height; y++)\n        {\n            distancesBuffer[x, y] = int.MaxValue;\n        }\n    }\n    Array.Clear(visitedBuffer, 0, visitedBuffer.Length);\n    heapBuffer.Clear();\n\n    distancesBuffer[fromPos.x, fromPos.y] = 0;\n    heapBuffer.Enqueue(fromPos, 0);\n\n    // 힙이 빌때까지\n    while (heapBuffer.Count > 0)\n    {\n        Vector2Int curPos = heapBuffer.Dequeue();\n\n        // 이미 방문한 노드인지, 아니라면 이제 방문 체크\n        if (visitedBuffer[curPos.x, curPos.y]) continue;\n        visitedBuffer[curPos.x, curPos.y] = true;\n\n        // 4방향으로 이동\n        foreach(var dir in GridDirections.Direction)\n        {\n            Vector2Int nextPos = curPos + dir;\n\n            bool gridCondition = nextPos.x >= 0 && nextPos.y >= 0 && nextPos.x < Width && nextPos.y < Height;\n\n            // 범위 이내, Wall이 아니면\n            if(gridCondition && GetTile(nextPos) != TileType.Wall)\n            {\n                int moveCost = GetTile(nextPos) == TileType.Normal ? NORMAL_COST : ROUGH_COST;\n\n                // new거리 = 현 타일 + 이동비용\n                int newDist = distancesBuffer[curPos.x, curPos.y] + moveCost;\n                if (newDist < distancesBuffer[nextPos.x, nextPos.y])\n                {\n                    distancesBuffer[nextPos.x, nextPos.y] = newDist;\n                    heapBuffer.Enqueue(nextPos, newDist);\n                }\n\n            }\n        }\n    }\n\n    return distancesBuffer;\n}"
     },
     {
      "title": "재계산 조건",
      "file": "PlayerRoomTracker.cs",
      "lines": [
       [
        46,
        69
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Runtime/PlayerRoomTracker.cs#L46-L69"
      ],
      "code": "private void FixedUpdate()\n{\n    if (curRuntimeData == null) return;\n\n    Vector2Int playerLocalPos = coordinateConverter.GetLocalPos(curRuntimeData.room, playerTransform.position);\n    bool playerInBounds = playerLocalPos.x >= 0 && playerLocalPos.y >= 0\n    && playerLocalPos.x < curRuntimeData.tileGrid.Width && playerLocalPos.y < curRuntimeData.tileGrid.Height;\n\n    if(playerInBounds)\n    {\n        CurrentPlayerTile = curRuntimeData.tileGrid.GetTile(playerLocalPos);\n\n        // 쫓아올 몬스터가 없거나 플레이어가 이전과 같은 타일에 머물러 있으면\n        // 결과가 동일하므로 재계산 건너뜀\n        bool hasChasers = curRuntimeData.spawnedMonsters.Count > 0;\n        bool playerMovedTile = playerLocalPos != lastComputedLocalPos;\n\n        if (hasChasers && playerMovedTile)\n        {\n            curRuntimeData.distanceField = curRuntimeData.tileGrid.ComputeDistanceField(playerLocalPos);\n            lastComputedLocalPos = playerLocalPos;\n        }\n    }\n}"
     },
     {
      "title": "몬스터 이동",
      "file": "Monster.cs",
      "lines": [
       [
        106,
        141
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Monster/Runtime/Monster.cs#L106-L141"
      ],
      "code": "private void Chase()\n{\n    if (runtimeData == null || runtimeData.distanceField == null) return;\n\n    Vector2Int localPos = coordinateConverter.GetLocalPos(runtimeData.room, transform.position);\n    bool selfInBounds = localPos.x >= 0 && localPos.y >= 0\n    && localPos.x < runtimeData.tileGrid.Width && localPos.y < runtimeData.tileGrid.Height;\n    if (!selfInBounds) return;\n\n    Vector2Int bestDir = Vector2Int.zero;\n    int bestDist = runtimeData.distanceField[localPos.x, localPos.y];\n\n    foreach (Vector2Int dir in GridDirections.Direction)\n    {\n        Vector2Int nextPos = localPos + dir;\n\n        bool inBounds = nextPos.x >= 0 && nextPos.y >= 0\n        && nextPos.x < runtimeData.tileGrid.Width && nextPos.y < runtimeData.tileGrid.Height;\n\n        if (!inBounds) continue;\n\n        int dist = runtimeData.distanceField[nextPos.x, nextPos.y];\n        if (dist < bestDist)\n        {\n            bestDist = dist;\n            bestDir = dir;\n        }\n    }\n\n    float speedMultiplier = runtimeData.tileGrid.GetTile(localPos) == TileType.Rough\n                            ? RoomTileGrid.ROUGH_SPEED_MULTIPLIER : 1f;\n\n    Vector2 velocity = new Vector2(bestDir.x, bestDir.y).normalized * monsterData.MoveSpeed * speedMultiplier;\n\n    rb.linearVelocity = velocity;\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/dungeon/recalc-before.webp",
      "cap": "재계산 시점 최적화 이전 빈도 (5초간)",
      "w": 807,
      "h": 426
     },
     {
      "src": "img/dungeon/recalc-after.webp",
      "cap": "재계산 시점 최적화 이후 빈도 (5초간)",
      "w": 806,
      "h": 427
     },
     {
      "src": "img/dungeon/profiler.webp",
      "cap": "Unity Profiler: 거리장 재계산 1회 0.13ms, GC Alloc 0 B",
      "w": 803,
      "h": 113
     }
    ]
   },
   {
    "what": "절차적 던전 생성 (랜덤워크 + BFS)",
    "desc": [
     "매 판마다 **방 배치, 방 종류, 방 안의 지형**이 새로 만들어지는 던전을 생성"
    ],
    "req": [
     "[R1] 모든 방이 **시작 방과 이어져** 있음",
     "[R2] 방 안의 벽이 아닌 **모든 칸에 문에서 걸어서 갈 수 있음** (고립된 구역 없음)",
     "[R3] 보스방은 **시작 방에서 가장 먼 방**",
     "[R4] **시드를 고정하면 같은 던전**이 다시 생성됨"
    ],
    "choice": [
     [
      "방 배치: **랜덤 워크**",
      [
       "한 칸씩 걸어가며 방을 만들기 때문에 새 방은 항상 직전 방과 연결됨 → 방을 먼저 흩뿌리고 나중에 이어 붙이는 방식과 달리 **따로 연결 검사를 하지 않아도 R1이 보장**됨",
       "이미 만든 방을 다시 지나가면 연결만 추가되어 순환 경로가 생김 → 일직선 던전이 되지 않음"
      ]
     ],
     [
      "보스방 지정: 다익스트라가 아닌 **BFS**",
      [
       "방과 방 사이 이동 비용이 모두 같아 가중치가 필요 없음 → 가장 단순한 BFS로 충분 (칸마다 비용이 다른 몬스터 추적에서 다익스트라를 고른 것과 반대 이유)"
      ]
     ],
     [
      "**방 연결 구조 → 방 내부 지형** 2단계로 분리",
      [
       "방 내부 지형은 문 위치가 정해져야 만들 수 있으므로, 방 연결 구조를 먼저 확정한 뒤 방마다 문 위치를 넘겨 지형을 생성",
       "지형 검증에 실패하면 **그 방의 지형만 다시 생성**하면 되어 던전 전체를 다시 만들 필요가 없음"
      ]
     ]
    ],
    "impl": [
     "방 배치: 격자 위에서 상하좌우 중 한 방향으로 한 칸씩 이동하며 방을 생성하고, 이미 방이 있으면 연결만 추가",
     [
      "방 종류 배치",
      [
       "보스방: 시작 방에서 BFS로 **방 사이 거리**를 계산해 가장 먼 방으로 지정",
       "보물방: 일반 방을 무작위로 섞은 뒤(Fisher-Yates) 일반 방 수의 1/3(올림)만큼 지정"
      ]
     ],
     [
      "방 내부 지형: 테두리는 벽(문 칸 제외), 안쪽 칸을 섞은 뒤 정해진 비율만큼 벽 · 거친 지형 배치",
      [
       "**연결성 검증**: 첫 번째 문에서 BFS로 갈 수 있는 칸 수를 세어 **벽이 아닌 칸 수와 같은지** 확인",
       "고립된 구역이 있으면 그 방의 지형을 다시 생성 (최대 시도 횟수를 넘으면 오류로 중단)"
      ]
     ],
     "시드 고정 옵션: 문제가 난 던전을 똑같이 다시 만들어 디버깅"
    ],
    "result": [
     "[R1] 모든 방이 시작 방과 이어진 상태로 생성되고, 순환 · 합류 경로가 생겨 탐험 동선이 단조롭지 않음",
     "[R2] 고립된 구역이나 막힌 문이 생기지 않음 (검증을 통과한 지형만 사용)",
     "[R3] 보스방은 항상 시작 방에서 가장 먼 방에 배치 (시드 10: 4칸 / 시드 11: 5칸 거리)",
     "[R4] 같은 시드로 같은 던전을 재현해, 문제가 난 던전을 다시 만들어 디버깅에 활용"
    ],
    "code": [
     {
      "title": "방 배치: 랜덤 워크",
      "file": "DungeonGenerator.cs",
      "lines": [
       [
        21,
        92
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Generation/DungeonGenerator.cs#L21-L92"
      ],
      "code": "public DungeonGraph Generate()\n{\n    int nextId = 0;\n    DungeonGraph graph = new DungeonGraph();\n    Dictionary<Vector2Int, Room> occupied = new Dictionary<Vector2Int, Room>();\n    Vector2Int currentPos = Vector2Int.zero;\n\n    int targetCount = Random.Range(minRooms, maxRooms + 1);\n    int attempts = 0;\n\n    // 시작(초기) 방\n    Room startRoom = new Room\n    {\n        Id = nextId,\n        Type = RoomType.Start,\n        GridPos = currentPos,\n        Size = Vector2Int.one,\n        ConnectedRoomIds = new List<int>()\n    };\n\n    nextId++;\n    graph.AddRoom(startRoom);\n    occupied.Add(currentPos, startRoom);\n\n    // 방 생성 루프\n    while(occupied.Count < targetCount && attempts < maxAttempts)\n    {\n        // 다음 방 위치\n        Vector2Int dir = GridDirections.Direction[Random.Range(0, GridDirections.Direction.Length)];\n        Vector2Int nextPos = currentPos + dir;\n\n        // 현재 방\n        Room currentRoom = occupied[currentPos];\n\n        // 다음 방의 키가 딕셔너리에 등록되어있다면\n        if (occupied.ContainsKey(nextPos))\n        {\n            // 다음 방(이미 존재함)\n            Room existingRoom = occupied[nextPos];\n\n            if (!currentRoom.ConnectedRoomIds.Contains(existingRoom.Id))\n            {\n                currentRoom.ConnectedRoomIds.Add(existingRoom.Id);\n                existingRoom.ConnectedRoomIds.Add(currentRoom.Id);\n            }\n        }\n        // 등록되어 있지 않다면\n        else\n        {\n            Room nextRoom = new Room\n            {\n                Id = nextId,\n                Type = RoomType.Normal,\n                GridPos = nextPos,\n                Size = Vector2Int.one,\n                ConnectedRoomIds = new List<int>()\n            };\n\n            nextId++;\n            graph.AddRoom(nextRoom);\n            occupied.Add(nextPos, nextRoom);\n\n            currentRoom.ConnectedRoomIds.Add(nextRoom.Id);\n            nextRoom.ConnectedRoomIds.Add(currentRoom.Id);\n        }\n\n        currentPos = nextPos;\n        attempts++;\n    }\n\n    return graph;\n}"
     },
     {
      "title": "보스방 배치: BFS",
      "file": "DungeonTypeAssigner.cs",
      "lines": [
       [
        10,
        40
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Generation/DungeonTypeAssigner.cs#L10-L40"
      ],
      "code": "public void AssignBossRoom(DungeonGraph graph)\n{\n    int farDistance = -1;\n    int roomId = -1;\n\n    // 그래프 내 방에서\n    foreach (var room in graph.AllRooms)\n    {\n        // 스타트 방을 찾아서\n        if (room.Type == RoomType.Start)\n        {\n            Dictionary<int, int> distances = graph.ComputeDistances(room.Id);\n\n            // 거리가 가장 먼 방을 찾아\n            foreach (var distance in distances)\n            {\n                if (farDistance < distance.Value)\n                {\n                    roomId = distance.Key;\n                    farDistance = distance.Value;\n                }\n            }\n            break;\n        }\n    }\n\n    // 보스 방으로 설정\n    Room bossRoom = graph.GetRoom(roomId);\n    bossRoom.Type = RoomType.Boss;\n\n}"
     },
     {
      "title": "방 내부 지형",
      "file": "TileGridGenerator.cs",
      "lines": [
       [
        22,
        95
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Generation/TileGridGenerator.cs#L22-L95"
      ],
      "code": "public RoomTileGrid Generate(List<Vector2Int> doorPositions)\n{\n    // 랜덤으로 장애물 배치 전 작업(좌표 중 랜덤 값 불러오기)\n    // 1. 리스트에 좌표 전부 넣기 (벽 제외)\n    List<Vector2Int> innerTiles = new List<Vector2Int>();\n    for (int x = 1; x < width -1 ; x++)\n    {\n        for (int y = 1; y < height - 1; y++)\n        {\n            innerTiles.Add(new Vector2Int(x, y));\n        }\n    }\n\n    int attempts = 0;\n    while (attempts < maxAttempts)\n    {\n        RoomTileGrid roomTile = new RoomTileGrid(width, height);\n\n        // 벽 중에 door 제외\n        for (int x = 0; x < width; x++)\n        {\n            for (int y = 0; y < height; y++)\n            {\n                bool isBorder = x == 0 || x == width - 1\n                    || y == 0 || y == height - 1;\n\n                if(isBorder)\n                {\n                    Vector2Int pos = new Vector2Int(x, y);\n                    if(!doorPositions.Contains(pos))\n                    {\n                        // 문이 아닌 것들만 wall 타입 tile로\n                        roomTile.SetTile(pos, TileType.Wall);\n                    }\n                }\n            }\n        }\n\n        // 2. 리스트 랜덤으로 섞기 (Fisher-Yates 셔플)\n        for (int i = innerTiles.Count -1 ; i > 0; i--)\n        {\n            int randomIndex = UnityEngine.Random.Range(0, i+1);\n\n            Vector2Int tmp = innerTiles[randomIndex];\n            innerTiles[randomIndex] = innerTiles[i];\n            innerTiles[i] = tmp;\n        }\n\n        int wallCount = Mathf.CeilToInt(innerTiles.Count * wallRatio);\n        int roughCount = Mathf.CeilToInt(innerTiles.Count * roughRatio);\n\n        for (int i = 0; i < wallCount + roughCount; i++)\n        {\n            if (i < wallCount)\n            {\n                roomTile.SetTile(innerTiles[i], TileType.Wall);\n            }\n            else\n            {\n                roomTile.SetTile(innerTiles[i], TileType.Rough);\n            }\n\n        }\n\n        // 첫번째 문에서부터 모두 도달할수있다면 (다른 문은 nonWall에 포함되어있기에 )\n        if (roomTile.IsAllReachable(doorPositions[0]))\n            return roomTile;\n\n        attempts++;\n    }\n\n\n    throw new InvalidOperationException($\"maxAttempts({maxAttempts})번 시도했지만 유효한 지형을 생성하지 못했습니다.\");\n}"
     },
     {
      "title": "연결성 검증: BFS",
      "file": "RoomTileGrid.cs",
      "lines": [
       [
        36,
        90
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Dungeon/Generation/RoomTileGrid.cs#L36-L90"
      ],
      "code": "public bool IsAllReachable(Vector2Int startPos)\n{\n    int nonWallCount = 0;\n\n    // 1) \"이론적으로 도달해야하는 칸\" 개수 정하기 => Wall이 아닌 칸 (Normal + Rough 타일)\n    for (int x = 0; x < Width; x++)\n    {\n        for (int y = 0; y < Height; y++)\n        {\n            Vector2Int pos = new Vector2Int(x, y);\n            if (GetTile(pos) != TileType.Wall) nonWallCount++;\n        }\n    }\n\n    // 시작점부터 BFS 돌리기, WALL 제외 모두 닿을 수 있는지\n\n    // 2) BFS 준비\n    // 이미 가본 곳 = visited         가야할 곳 = position\n    HashSet<Vector2Int> visited = new HashSet<Vector2Int> ();\n    Queue<Vector2Int> position = new Queue<Vector2Int>();\n\n    // 3) 시작점 (문 좌표)을 방문 처리 후 대기열\n    visited.Add(startPos);\n    position.Enqueue(startPos);\n\n    // 4) 대기열이 전부 빌때까지  => 더이상 가 볼 곳이 없음\n    while (position.Count > 0)\n    {\n\n        // 5) 대기열에서 꺼냄 => FIFO라 가까운칸 먼저\n        Vector2Int curPos = position.Dequeue();\n\n        // 6) 현재 칸 기준 4방향 모두 확인\n        foreach (Vector2Int dir in GridDirections.Direction)\n        {\n            Vector2Int nextPos = curPos + dir;\n\n            // 7) 이웃하는 칸이 갈수 있는 곳인지 확인\n            // 조건 : 그리드 범위 안, wall이 아님, 아직 안가봄\n            bool condition = nextPos.x < Width && nextPos.x >= 0 && nextPos.y < Height && nextPos.y >= 0\n                && GetTile(nextPos)!= TileType.Wall\n                && !visited.Contains(nextPos);\n\n            // 8) 해당 조건에 통과 => 방문 처리 및 대기열에 추가\n            if(condition)\n            {\n                visited.Add(nextPos);\n                position.Enqueue(nextPos);\n            }\n        }\n    }\n\n    // 9) 1에서 구한 칸 수와 방문한 칸수가 같다면 고립 구역 없음 판정\n    return visited.Count == nonWallCount;\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/dungeon/pipeline.webp",
      "cap": "던전 생성 파이프라인",
      "w": 851,
      "h": 314
     },
     {
      "src": "img/dungeon/room-tiles.webp",
      "cap": "방 내부 타일 생성 결과",
      "w": 570,
      "h": 505
     },
     {
      "src": "img/dungeon/seeds.webp",
      "cap": "시드별 던전 생성 결과: 시드마다 방 배치가 달라지며, 보스방은 시작 방에서 BFS 거리가 가장 먼 방에 배치됨 (시드 10: 4칸 / 시드 11: 5칸)",
      "w": 584,
      "h": 403
     }
    ],
    "limit": [
     "던전 생성이 Unity의 공용 난수를 다른 시스템(장식 배치 등)과 함께 사용 → 코드 수정으로 난수를 꺼내는 순서가 바뀌면 같은 시드라도 다른 던전이 나올 수 있음. 던전 생성 전용 난수 객체를 따로 두는 구조로 개선 필요"
    ]
   },
   {
    "what": "SO 이벤트 채널 (옵저버 패턴)",
    "desc": [
     "게임 시스템끼리 서로를 직접 참조하지 않고, 공용 **이벤트 채널**(ScriptableObject 에셋)을 통해 사건을 주고받는 구조"
    ],
    "req": [
     "[R1] 몬스터 사망, 방 클리어 같은 **사건 하나를 여러 시스템이 받아야 함** (1:N)",
     "[R2] 새 시스템(예: 사운드)을 붙일 때 **기존 게임플레이 코드를 거의 고치지 않아야 함**"
    ],
    "choice": [
     [
      "알릴 대상을 직접 참조하는 대신 **ScriptableObject 이벤트 채널**",
      [
       "직접 참조하면 몬스터가 아이템 드랍 · 사운드 · 스테이지 관리를 모두 알아야 하고, 받는 쪽이 늘 때마다 몬스터 코드를 고쳐야 함 (R2를 만족하지 못함)",
       "채널을 쓰면 보내는 쪽은 **채널에 알리기만** 하고 누가 받는지 모름 → 받는 쪽은 채널을 구독하기만 하면 됨",
       "채널이 에셋 파일이라 인스펙터에서 끼워 연결하므로, 씬이 달라도 같은 채널을 공유하고 연결을 바꿀 때 코드를 고치지 않아도 됨"
      ]
     ]
    ],
    "impl": [
     [
      "공통 채널 틀 하나를 만들고, **전달할 데이터 종류만 바꿔** 새 채널을 추가",
      [
       "방 · 아이템 · 몬스터 · 몬스터 사망 정보 채널은 각각 한 줄 상속으로 추가",
       "전달할 데이터가 없는 사건(플레이어 공격, 승리 등)은 데이터 없는 채널로 따로 둠"
      ]
     ],
     "받는 쪽은 오브젝트가 **켜질 때 구독, 꺼질 때 해제**를 짝으로 맞춰 해제 누락 방지",
     [
      "1:N 연결 예시",
      [
       "몬스터 사망 → 아이템 드랍, 효과음 재생",
       "방 클리어 → 문 열림, 스테이지 클리어 판정"
      ]
     ]
    ],
    "result": [
     "[R1] 사건 하나를 여러 시스템이 받음: 몬스터 사망 1건 → 아이템 드랍 + 효과음, 방 클리어 1건 → 문 열림 + 스테이지 클리어 판정",
     "[R2] 사운드 시스템을 나중에 추가할 때 기존 게임플레이 코드는 **알림 한 줄씩만 추가** (기존 파일당 2~6줄 변경), 재생은 사운드 관리자가 채널을 구독해 처리"
    ],
    "code": [
     {
      "title": "제네릭 베이스 채널",
      "file": "EventChannelSO.cs",
      "lines": [
       [
        1,
        11
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Events/EventChannelSO.cs#L1-L11"
      ],
      "code": "using System;\nusing UnityEngine;\n\npublic abstract class EventChannel<T> : ScriptableObject\n{\n    public event Action<T> OnEventRaised;\n    public void Raise(T value)\n    {\n        OnEventRaised?.Invoke(value);\n    }\n}"
     },
     {
      "title": "발행자: 몬스터 사망",
      "file": "Monster.cs",
      "lines": [
       [
        183,
        192
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Monster/Runtime/Monster.cs#L183-L192"
      ],
      "code": "private IEnumerator ReleaseAfterDeathAnim(MonsterData data, Vector3 pos)\n{\n    yield return new WaitForSeconds(deathAnimationDuration);\n\n    // 오브젝트 풀에 반납 (SetActive(false) + spawner.ReleaseMonster)\n    spawner.ReleaseMonster(sourcePrefab, this);\n\n    // 이벤트 발행\n    onMonsterKilledChannel.Raise(new MonsterDeathInfo { MonsterData = data, Position = pos });\n}"
     },
     {
      "title": "구독자: 드랍 아이템 생성",
      "file": "DropSpawner.cs",
      "lines": [
       [
        1,
        28
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Item/DropSpawner.cs#L1-L28"
      ],
      "code": "using UnityEngine;\n\npublic class DropSpawner : MonoBehaviour\n{\n    [SerializeField] private GameObject prefab;\n    [SerializeField] private MonsterDeathInfoEventChannel onMonsterKilledChannel;\n\n    private void OnEnable()\n    {\n        onMonsterKilledChannel.OnEventRaised += OnMonsterKilled;\n    }\n\n    private void OnDisable()\n    {\n        onMonsterKilledChannel.OnEventRaised -= OnMonsterKilled;\n    }\n\n    private void OnMonsterKilled(MonsterDeathInfo info)\n    {\n        DropTableRoller roller = new DropTableRoller();\n        ItemData item = roller.RollDrop(info.MonsterData.DropTable);\n\n        DroppedItem droppedItem = ObjectPoolManager.Instance.Get<DroppedItem>(prefab);\n        droppedItem.transform.position = info.Position;\n        droppedItem.SourcePrefab = prefab;\n        droppedItem.SetItem(item);\n    }\n}"
     },
     {
      "title": "사운드 추가 커밋: 기존 코드 변경량",
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/commit/1ec4be8707c23011d5ded94906ccb0033a6cb3e3"
      ],
      "note": "커밋 1ec4be8 · 새 파일(사운드 관리자, 채널)을 빼면 기존 게임플레이 코드는 알림(Raise) 추가 위주로 2~6줄씩만 바뀜",
      "code": "// 기존 파일 변경량 (+추가 / -삭제)\nMonster.cs              | 6 +++--  (공격·피격 알림 추가, 사망 채널 타입 변경)\nPlayerAttack.cs         | 2 ++     (공격 알림 추가)\nPlayerStats.cs          | 2 ++     (피격 알림 추가)\nDungeonCycleManager.cs  | 2 ++     (승리 알림 추가)\nDungeonRunManager.cs    | 2 ++     (던전 시작 알림 추가)\nDropSpawner.cs          | 2 +-     (채널 타입 이름 변경)\nMonsterSpawner.cs       | 2 +-     (채널 타입 이름 변경)\n\n// 새로 추가\nSoundManager.cs         | 108 +    (채널 구독 → 효과음·배경음 재생)"
     }
    ],
    "imgs": [
     {
      "src": "img/dungeon/event-channel.webp",
      "cap": "이벤트 채널 구조: 보내는 쪽(방 입장 감지, 몬스터)은 채널에 알리기만 하고 받는 쪽을 모름",
      "w": 851,
      "h": 394
     }
    ]
   },
   {
    "what": "UI 시스템 (인벤토리 · 설정 패널)",
    "desc": [
     "인벤토리 · 장비창 · 스탯 표시와, 볼륨을 조절하는 설정 패널"
    ],
    "req": [
     "[R1] 인벤토리를 여는 동안 게임은 계속 진행되지만 **캐릭터는 움직이거나 공격하지 않음**",
     "[R2] ESC 키 하나로 설정 패널을 열고 닫되, **한 번 누를 때 열기와 닫기가 겹치지 않음**",
     "[R3] 타이틀과 스테이지에서 **같은 설정 패널**을 사용 (스테이지에서는 게임 일시정지)",
     "[R4] 인벤토리 칸 수를 바꿀 때 **UI를 손으로 다시 배치하지 않음**"
    ],
    "choice": [
     [
      "입력 차단: 기능마다 확인하는 대신 **플레이어 조작 입력 묶음(Action Map)을 통째로 끔**",
      [
       "이동 · 공격 코드마다 ‘인벤토리가 열렸나?’를 확인하면, 조작 기능이 늘 때마다 확인 코드를 빠뜨릴 위험이 커짐",
       "입력 묶음 자체를 끄면 **차단 지점이 한 곳**이라, 나중에 조작이 추가돼도 함께 차단됨"
      ]
     ],
     [
      "ESC: **여는 쪽과 닫는 쪽을 나누고 반응 조건을 분리**",
      [
       "닫기는 닫기 버튼과 ESC를 함께 처리하는 공용 닫기 스크립트가, 열기는 설정 패널 전용 스크립트가 맡음 → 둘 다 ESC를 받기 때문에 조건 없이 두면 동작이 겹칠 수 있음",
       "여는 쪽은 패널이 **꺼져 있을 때만**, 닫는 쪽은 **켜져 있을 때만** 반응하게 하여 한 번 누를 때 하나만 동작"
      ]
     ],
     [
      "설정 패널: 씬마다 따로 만들지 않고 **프리팹 하나 + ‘일시정지 여부’ 옵션**",
      [
       "타이틀에는 멈출 게임이 없고 스테이지에서는 멈춰야 하므로, 같은 패널에 옵션 하나만 다르게 둠"
      ]
     ]
    ],
    "impl": [
     [
      "인벤토리 슬롯: 설정된 **칸 수만큼 슬롯을 자동 생성**하고 격자 레이아웃으로 자동 정렬",
      [
       "슬롯 좌클릭 = 장착, 우클릭 = 버리기"
      ]
     ],
     "인벤토리를 열면 플레이어 조작 입력 묶음을 끄고, 닫으면 다시 켬",
     "ESC: 열기 담당은 패널이 꺼져 있을 때만, 닫기 담당은 켜져 있을 때만 입력을 받음",
     [
      "설정 패널: 하나의 프리팹을 타이틀과 스테이지에 배치하고, 스테이지에서만 열릴 때 게임 일시정지 · 닫힐 때 재개",
      [
       "볼륨 슬라이더 값(0~1)을 데시벨로 변환(log10 × 20)해 **귀로 느끼는 크기 변화와 맞춤**"
      ]
     ]
    ],
    "result": [
     "[R1] 인벤토리를 조작하는 동안 캐릭터가 의도치 않게 움직이거나 공격하지 않음 (아래 영상)",
     "[R2] ESC 한 번에 열기 · 닫기 중 하나만 동작",
     "[R3] 설정 패널 프리팹 하나로 타이틀과 스테이지를 모두 처리",
     "[R4] 인벤토리 크기를 **설정값 하나로 조절** (슬롯 자동 생성 · 정렬)"
    ],
    "code": [
     {
      "title": "슬롯 동적 생성",
      "file": "InventorySlotSpawner.cs",
      "lines": [
       [
        1,
        29
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Item/InventorySlotSpawner.cs#L1-L29"
      ],
      "code": "using UnityEngine;\nusing System.Collections.Generic;\n\npublic class InventorySlotSpawner : MonoBehaviour\n{\n    [SerializeField] private Inventory inventory;\n    [SerializeField] private GameObject slotPrefab;\n    [SerializeField] private Transform slotContainer;\n    private List<InventorySlotUI> slots = new List<InventorySlotUI>();\n\n    public IEnumerable<InventorySlotUI> AllSlots => slots;\n\n    private void Start()\n    {\n        for (int i = 0; i < inventory.InventorySize; i++)\n        {\n            GameObject slotObj = Instantiate(slotPrefab,slotContainer);\n            InventorySlotUI slot = slotObj.GetComponent<InventorySlotUI>();\n            \n            slot.SetIndex(i);\n\n            slots.Add(slot);\n\n            InventoryClickHandler handler = slotObj.AddComponent<InventoryClickHandler>();\n            handler.SetInventory(inventory);\n        }\n    }\n\n}"
     },
     {
      "title": "인벤토리 열림 시 입력 차단",
      "file": "InventoryUIController.cs",
      "lines": [
       [
        1,
        31
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/Item/InventoryUIController.cs#L1-L31"
      ],
      "code": "using UnityEngine;\n\npublic class InventoryUIController : MonoBehaviour\n{\n    [SerializeField] private GameObject inventoryPanel;\n    private PlayerInputActions playerInput;\n\n    private void Start()\n    {\n        playerInput = PlayerActionManager.Instance.Actions;\n    }\n\n    private void Update()\n    {\n        if(playerInput.UI.ToggleInventory.WasPressedThisFrame())\n        {\n            inventoryPanel.SetActive(!inventoryPanel.activeSelf);\n\n            if (inventoryPanel.activeSelf)\n            {\n                PlayerActionManager.Instance.Actions.Player.Disable();\n            }\n            else\n            {\n                PlayerActionManager.Instance.Actions.Player.Enable();\n            }\n        }\n\n    }\n\n}"
     },
     {
      "title": "ESC 책임 분리, 여는 쪽",
      "file": "PausePanelTrigger.cs",
      "lines": [
       [
        1,
        24
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/711cacd2ded2e652ddd744b7a5706a9254f88269/Assets/Scripts/GameFlow/PausePanelTrigger.cs#L1-L24"
      ],
      "code": "using UnityEngine;\n\n// 패널이 꺼져있을 때만 ESC로 열어줌. 닫는 건 ClosablePanel이 담당(패널이 켜져있을 때만 반응)하므로 서로 겹치지 않음\npublic class PausePanelTrigger : MonoBehaviour\n{\n    [SerializeField] private GameObject settingsPanel;\n\n    private PlayerInputActions playerInput;\n\n    private void Start()\n    {\n        playerInput = PlayerActionManager.Instance.Actions;\n    }\n\n    private void Update()\n    {\n        if (settingsPanel.activeSelf) return;\n\n        if (playerInput.UI.Cancel.WasPressedThisFrame())\n        {\n            settingsPanel.SetActive(true);\n        }\n    }\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/dungeon/inventory-actionmap.mp4",
      "cap": "인벤토리를 여는 동안 플레이어 조작 입력이 꺼짐 (영상)",
      "w": 1556,
      "h": 592
     },
     {
      "src": "img/dungeon/volume-slider.webp",
      "cap": "볼륨 슬라이더 값이 바뀌면 사운드 관리자로 전달해 데시벨로 변환",
      "w": 607,
      "h": 107
     }
    ]
   }
  ],
  "troubles": [
   {
    "title": "방 입장 시 문 콜라이더에 끼는 이슈",
    "link": "https://velog.io/@jinnnyjin/UnityC%EB%B0%A9-%EC%9E%85%EC%9E%A5-%EC%8B%9C-%EB%AC%B8-%EC%BD%9C%EB%9D%BC%EC%9D%B4%EB%8D%94%EC%97%90-%EB%81%BC%EB%8A%94-%EC%9D%B4%EC%8A%88",
    "s": [
     "방에 들어가는 순간 문이 닫히면서 플레이어가 **문 콜라이더에 끼거나 밀려남**"
    ],
    "h": [
     "1차 가설: 방 입장을 감지하는 영역(트리거)의 경계가 벽 안쪽 면과 같아서, 플레이어가 아직 문 칸 위에 있을 때 입장으로 판정되고 그 자리에서 문이 닫힘",
     "2차 가설: 감지 영역을 줄여도 **오른쪽 · 위쪽 문에서만** 계속 끼므로, 영역의 위치 자체가 방 중심에서 어긋나 있음"
    ],
    "v": [
     "Scene 뷰에서 감지 영역을 확인한 결과 **오른쪽 위로 0.5칸 치우쳐** 있음",
     "원인: **짝수 크기(10×10) 방의 중심은 칸과 칸 사이의 경계**인데, 칸 하나의 중심 좌표를 기준으로 계산해 0.5칸 어긋남"
    ],
    "f": [
     "중심 계산 기준을 **칸 중심 → 칸 모서리**로 변경 (Unity 함수 GetCellCenterWorld → CellToWorld)",
     "감지 영역을 방 크기보다 3칸 작게 하여 **벽 안쪽 면과 0.5칸씩 틈**을 둠 → 문 칸을 완전히 지난 뒤에 입장으로 판정",
     "결과: 문에 끼는 현상과, 감지 영역을 건너뛰고 방을 통과하는 경우가 **모두 없어짐**"
    ],
    "s_imgs": [
     {
      "src": "img/dungeon/door-before.webp",
      "cap": "해결 전: 중심 좌표 치우침",
      "w": 461,
      "h": 391
     }
    ],
    "f_imgs": [
     {
      "src": "img/dungeon/door-after.mp4",
      "cap": "해결 후: 밀림 없이 이동 (GIF)",
      "w": 940,
      "h": 578
     }
    ]
   },
   {
    "title": "오브젝트 풀링 사용 시 재시작 정리 누락 이슈",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EC%98%A4%EB%B8%8C%EC%A0%9D%ED%8A%B8-%ED%92%80%EB%A7%81-%EC%82%AC%EC%9A%A9-%EC%8B%9C-%EC%9E%AC%EC%8B%9C%EC%9E%91-%EC%A0%95%EB%A6%AC-%EB%88%84%EB%9D%BD-%EC%9D%B4%EC%8A%88",
    "s": [
     "재시작하면 던전은 새로 생성되지만, **이전 판의 몬스터 · 드랍 아이템 · 투사체가 그대로 남아 있음**"
    ],
    "h": [
     "재시작할 때 호출되는 던전 정리 함수가 **오브젝트 풀에서 꺼낸 오브젝트는 정리하지 않음**"
    ],
    "v": [
     "던전 정리 함수는 던전이 직접 만든 방 감지 영역 · 문 · 장식 · 타일만 정리하고 있었음",
     "드랍 아이템과 투사체는 다른 시스템이 풀에서 꺼낸 것이라 **추적할 목록이 없었고**, 몬스터는 방마다 목록이 있었지만 정리할 때 쓰지 않았음"
    ],
    "f": [
     "몬스터: 방마다 가진 몬스터 목록을 돌며 풀에 반납",
     "드랍 아이템 · 투사체: 켜질 때 ‘활성 목록’에 스스로 등록하고 꺼질 때 빠지게 한 뒤, 정리 함수에서 **활성 목록 전체를 한 번에 반납**",
     "반납하는 순간 목록에서 자기 자신이 빠지므로, **목록 복사본을 돌며** 반납해 ‘순회 중 목록 변경’ 오류를 방지"
    ],
    "limit": [
     "던전을 그리는 스크립트가 투사체 · 드랍 아이템 정리까지 맡게 됨 → 재시작 이벤트 채널을 두고, 각 생성 담당이 자기가 만든 오브젝트를 반납하는 구조로 개선 필요"
    ],
    "code": [
     {
      "title": "수정 후 던전 정리 함수",
      "file": "DungeonRenderer.cs",
      "lines": [
       [
        242,
        284
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/DungeonAdventure/blob/9a4f868f9e8ece456be54efc110ca23c0f4b44d7/Assets/Scripts/Dungeon/Runtime/DungeonRenderer.cs#L242-L284"
      ],
      "note": "수정 커밋 9a4f868 기준",
      "code": "// 수정 후\nprivate void ClearDungeon()\n{\n    // 드랍된 아이템 전부 제거\n    foreach (var item in new List<DroppedItem>(DroppedItem.Active))\n    {\n        ObjectPoolManager.Instance.Release<DroppedItem>(item.SourcePrefab, item);\n    }\n\n    // 투사체 전부 제거\n    foreach (var projectile in new List<Projectile>(Projectile.Active))\n    {\n        ObjectPoolManager.Instance.Release<Projectile>(projectile.SourcePrefab, projectile);\n    }\n\n    foreach (RoomRuntimeData data in runData.Values)\n    {\n        // 몬스터 제거\n        foreach (Monster monster in data.spawnedMonsters)\n        {\n            monster.spawner.ReleaseMonster(monster.sourcePrefab, monster);\n        }\n\n        Destroy(data.roomObject);\n        foreach (var door in data.doors) Destroy(door);\n        foreach (var decoration in data.decorations) Destroy(decoration);\n    }\n\n    tilemap.ClearAllTiles();\n    runData.Clear();\n}"
     }
    ]
   }
  ],
  "retro": null,
  "links": [
   [
    "GitHub",
    "https://github.com/Jinnnyjin/DungeonAdventure"
   ],
   [
    "YouTube 플레이 영상",
    "https://www.youtube.com/watch?v=sN9aghAYg_8"
   ]
  ],
  "video": "sN9aghAYg_8",
  "role": "전체 설계·구현",
  "pdf": "pdf/dungeon.pdf",
  "kind": "Unity",
  "tags": [
   "C#"
  ],
  "cardMeta": "개인 1인 · 2026.08 – 09 (2주)",
  "cardRole": "기획 · 설계 · 구현 전담",
  "cardScope": [
   "몬스터 추적: 다익스트라 거리장",
   "절차적 던전 생성: 랜덤 워크 + BFS",
   "SO 이벤트 채널(옵저버 패턴)"
  ],
  "thumb": "img/dungeon/card.webp"
 },
 "monster": {
  "title": "뱀파이어 서바이벌류",
  "facts": [
   [
    "유형",
    "팀 프로젝트 (4인)"
   ],
   [
    "장르",
    "탑다운 서바이벌 액션"
   ],
   [
    "플랫폼",
    "Windows 10/11"
   ],
   [
    "기간",
    "2026.08.03 – 08.07 (1주), 이후 개인 리팩토링"
   ],
   [
    "역할",
    "몬스터 시스템 전담"
   ],
   [
    "환경",
    "Unity 6, Git"
   ]
  ],
  "oneline": "수십 마리가 몰려도 겹치지 않는 몬스터 AI와, 새 스킬을 추가해도 Monster.cs를 건드리지 않는 스킬 구조",
  "scope": [
   "몬스터 AI 이동(추적 + 분리)",
   "원거리·대시·투사체 스킬, 애니메이션·사운드 연동",
   "근접 공격·피격 처리, 오브젝트 풀링 연동",
   "팀 구조 변경(SO 데이터, BSObj, IStat)에 맞춘 리팩토링"
  ],
  "designs": [
   {
    "what": "몬스터 AI 이동 (추적 + 분리)",
    "desc": [
     "몬스터가 플레이어를 쫓으면서 **주변 몬스터와 간격을 벌려** 한 덩어리로 겹치지 않게 이동"
    ],
    "req": [
     "[R1] 수십 마리가 한꺼번에 몰려도 **한 점에 겹쳐 뭉개지지 않음** (한 마리씩 보이고 맞는 느낌 유지)",
     "[R2] 겹침을 막아도 몬스터 수와 관계없이 **플레이어 추적이 묻히지 않음**",
     "[R3] 모든 몬스터가 물리 업데이트마다(초당 50회) 주변을 검사해도 **검사 결과용 배열을 새로 만들지 않음** (가비지 컬렉션으로 인한 끊김 방지)",
     "[R4] 대시 중에는 방향을 다시 틀지 않고 **처음 방향으로 직진**"
    ],
    "choice": [
     [
      "몬스터끼리 물리 충돌로 밀어내는 대신, **분리 방향 + 추적 방향 합산**",
      [
       "물리 충돌로 막으면 몰려 있는 몬스터들이 서로 밀어내며 떨림이 생김 (첫 구현 커밋에서 충돌을 끄고 이 방식으로 바꾼 이유)",
       "주변 몬스터에게서 멀어지는 방향과 플레이어 쪽 방향을 **둘 다 크기 1로 맞춰 더함** → 겹치지 않으면서(R1), 주변 몬스터가 많아도 밀려나는 힘이 추적을 압도하지 않음(R2)"
      ]
     ],
     [
      "매번 새 배열을 받는 검사 대신, **미리 만든 배열에 결과를 받는 검사**",
      [
       "새 배열을 돌려주는 검사(Physics2D.OverlapCircleAll)는 몬스터 수 × 초당 50개의 배열을 만들어 R3을 만족하지 못함",
       "몬스터마다 10칸 배열을 한 번만 만들고, 검사 결과를 그 배열에 채우게 함"
      ]
     ]
    ],
    "impl": [
     "몬스터 콜라이더는 트리거로 두어 서로 물리적으로 밀지 않고, 간격 유지는 이동 방향 계산으로만 처리",
     "분리 방향: 반경 0.2 안의 몬스터(몬스터 레이어만, 자기 자신 제외)마다 ‘그 몬스터 → 나’ 벡터를 더한 뒤 크기 1로 맞춤",
     "최종 이동: (플레이어 쪽 방향 + 분리 방향)을 다시 크기 1로 맞추고 **이동 속도 × 이동 배율**만큼 이동",
     "대시 중에는 ‘방향 고정’ 상태가 되어 직전 추적 방향을 그대로 사용. 이동 배율 · 방향 고정 값은 스킬이 바꾸고 이동 담당이 읽는 공유 값 (0이면 정지, 2면 2배 속도)"
    ],
    "result": [
     "[R1] 몬스터가 몰려도 한 점에 뭉치지 않고 **서로 간격을 둔 채** 플레이어를 추적 (아래 이미지)",
     "[R2] 분리 방향을 크기 1로 맞춘 뒤 몬스터가 늘어도 추적 방향이 묻히지 않아 **플레이어 근처 떨림이 사라짐** → 트러블 슈팅 1",
     "[R3] 주변 검사 결과 배열: **검사마다 새로 생성 → 몬스터당 1번만 생성** 후 재사용 (아래 커밋)",
     "[R4] 대시 중에는 시작 방향으로 직진하고, 끝나면 방향 고정을 풀어 다시 추적"
    ],
    "limit": [
     "분리 방향을 만들 때 주변 몬스터와의 거리를 그대로 더해 **가까운 몬스터일수록 밀어내는 힘이 작음** → 거리에 반비례하는 가중치로 개선 가능"
    ],
    "imgs": [
     {
      "src": "img/monster/ai-move.webp",
      "cap": "몬스터마다 검사 반경(빨간 원)을 두고 서로 겹치지 않게 퍼져서 추적",
      "w": 318,
      "h": 215
     }
    ],
    "code": [
     {
      "title": "추적 + 분리 합산 이동",
      "file": "MonsterAIMove.cs",
      "lines": [
       [
        61,
        98
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/MonsterAIMove.cs#L61-L98"
      ],
      "code": "private void FixedUpdate()\n{\n    if( m_player == null) return;\n\n    // 분리로직 방향 (주변 몬스터로부터 밀려나는 방향)\n    Vector2 separateDir = GetSeparateDir();\n\n    Vector2 chaseDir = Vector2.zero;\n    if (LockDir == false)\n        // 평소: 실시간 플레이어 추적\n        chaseDir = GetChaseDIr();\n    else\n        // 대쉬스킬 중: 고정된 방향 유지\n        chaseDir = m_prevDirection;\n\n    // 플레이어 추적 + 타 몬스터 밀려남\n    Vector2 finalDir = (chaseDir + separateDir).normalized;\n\n    // 움직임 최종 로직\n    m_monsterRb.MovePosition(m_monsterRb.position + finalDir * m_monster.Info.Speed * MoveWeight * Time.fixedDeltaTime);\n\n    bool isMoving = finalDir.sqrMagnitude > 0.01f;\n\n    // ======== 애니메이션 ========\n    if (m_animTable != null)\n    {\n        m_animTable.SetBool(eEntityState.Run, isMoving);\n    }\n\n    if (m_animator != null)\n    {\n        m_animator.SetFloat(\"Horizontal\", chaseDir.x);\n        m_animator.SetFloat(\"Vertical\", chaseDir.y);\n    }\n\n    //\n    m_prevDirection = chaseDir;\n}"
     },
     {
      "title": "분리 방향 계산",
      "file": "MonsterAIMove.cs",
      "lines": [
       [
        100,
        120
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/MonsterAIMove.cs#L100-L120"
      ],
      "code": "// 분리 로직 -> 나 제외 주변 몬스터 확인 후 겹치지 않도록 방향 제어\nprivate Vector2 GetSeparateDir()\n{\n    Vector2 separation = Vector2.zero;\n\n    // 반경 내 몬스터 탐색\n    int count = Physics2D.OverlapCircle(transform.position, m_checkRadius, m_contactFilter ,m_overlapBuffer);\n\n    for (int i = 0; i< count; i++)\n    {\n        Collider2D other = m_overlapBuffer[i];\n\n        // 자기 자신 제외\n        if (other == m_myCollider) continue;\n\n        // 타 몬스터 -> 나 방향 벡터 누적\n        separation += m_monsterRb.position - other.attachedRigidbody.position;\n    }\n\n    return separation.normalized;\n}"
     },
     {
      "title": "검사 결과 배열 재사용 커밋",
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/commit/6a0f1d292de77c4ab4a254fc1b2433d78b2e05fb"
      ],
      "note": "커밋 6a0f1d2 · 검사마다 새 배열을 돌려받던 주변 검사를, 미리 만든 10칸 배열에 결과를 받는 검사로 변경",
      "code": "// 변경 전: 검사할 때마다 새 배열을 돌려받음\nCollider2D[] nearbyMonsters = Physics2D.OverlapCircleAll(transform.position, m_checkRadius);\n\n// 변경 후: 몬스터마다 한 번 만든 배열에 결과를 채움\nprivate Collider2D[] m_overlapBuffer = new Collider2D[10];\nint count = Physics2D.OverlapCircleNonAlloc(transform.position, m_checkRadius, m_overlapBuffer);"
     }
    ]
   },
   {
    "what": "몬스터 스킬 공통 실행 구조",
    "desc": [
     "몬스터 스킬(대시 · 범위 공격)의 **발동 순서를 부모 클래스 한 곳에서 처리**하고, 스킬마다 다른 동작만 따로 작성하는 구조"
    ],
    "req": [
     "[R1] 새 몬스터 스킬을 추가할 때 **쿨타임 · 발동 조건 · 중복 실행 확인 코드를 다시 쓰지 않음**",
     "[R2] 스킬을 추가해도 **몬스터 본체 스크립트를 고치지 않음**",
     "[R3] 스킬이 어떤 경로로 끝나든 **‘스킬 사용 중’ 표시가 해제**됨 (해제가 빠지면 그 몬스터는 다시 스킬을 못 씀)"
    ],
    "choice": [
     [
      "스킬마다 조건 확인을 직접 쓰는 대신, **몬스터 전용 부모 클래스**",
      [
       "기존에는 대시 · 범위 공격이 각각 쿨타임 확인 → 실행 중 확인 → 쿨타임 갱신을 반복했고, 대시 동작은 몬스터 본체 안에 있었음 (R1 · R2를 만족하지 못함)",
       "팀 공용 스킬 데이터를 상속한 부모가 **확인 순서와 종료 처리를 고정** → 자식은 스킬 동작과 (필요할 때만) 발동 조건만 채움 (R1 · R2 · R3)"
      ]
     ]
    ],
    "impl": [
     "팀원이 만든 공용 스킬 데이터(ScriptableObject)를 상속하고, 등록할 때 스킬 이름으로 쿨타임 타이머를 만듦",
     "매 프레임 **쿨타임 → 발동 조건(기본은 항상 통과) → 다른 스킬 실행 중 여부** 순서로 확인한 뒤, 쿨타임을 다시 돌리고 스킬을 코루틴으로 실행",
     "스킬 동작 코루틴이 끝나면 부모가 ‘스킬 사용 중’ 표시를 해제",
     [
      "자식 스킬",
      [
       "대시: 이동 배율 2배 + 방향 고정, 플레이어와 멀어지기 시작하면 0.3초 더 간 뒤 종료",
       "범위 공격: 사거리 안일 때만 발동(발동 조건), 멈춘 채 3초간 범위를 표시한 뒤 그때도 범위 안이면 피해"
      ]
     ]
    ],
    "result": [
     "[R1] 대시 · 범위 공격 모두 **스킬 동작만** 남고 쿨타임 · 중복 실행 확인 코드가 사라짐 (범위 공격은 사거리 조건만 추가)",
     "[R2] 구조 통일 커밋에서 대시 동작을 스킬 쪽으로 옮겨 몬스터 본체가 **57줄 줄었고**, 이후 스킬 추가에 본체 수정이 필요 없음",
     "[R3] 종료 처리를 부모가 맡아, 범위 공격에 새로 생긴 중간 종료 경로(플레이어 없음)에서도 **표시가 해제됨**"
    ],
    "limit": [
     "대시가 **속도 배율 값을 지속 시간으로도 같이 사용** (배율 2 → 2초) → 배율만 바꾸려 해도 지속 시간이 함께 바뀜. 지속 시간 값을 따로 두어야 함",
     "스킬 도중 몬스터가 죽으면 코루틴이 중단돼 종료 처리가 실행되지 않음 → 사용 중 표시는 재사용 초기화에서 복구되지만 **대시 잔상은 켜진 채 남을 수 있음**. 중단될 때 정리하는 처리 필요"
    ],
    "imgs": [
     {
      "src": "img/monster/skill-data.webp",
      "cap": "스킬 구조: 팀 공용 스킬 데이터 → 몬스터 전용 부모(본인) → 대시 · 범위 공격(본인)",
      "w": 1600,
      "h": 941
     }
    ],
    "code": [
     {
      "title": "몬스터 스킬 부모 클래스",
      "file": "MonsterSkillData.cs",
      "lines": [
       [
        4,
        47
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Skill/MonsterSkillData.cs#L4-L47"
      ],
      "code": "/// <summary>\n/// 몬스터 액티브 스킬 공통 베이스.\n/// 쿨타임 체크 -> 발동 조건 체크 -> 중복 실행 방지 -> 코루틴 실행 -> 종료 처리 흐름을 통일하고,\n/// 실제 스킬 동작(SkillRoutine)만 하위 클래스에서 구현하도록 책임을 분리한다.\n/// </summary>\npublic abstract class MonsterSkillData : SkillData\n{\n    protected abstract string SkillId { get; }\n\n    public override void Init(Skill skill)\n    {\n        base.Init(skill);\n        skill.CoolTimer.SetCool(SkillId, skill.Data.CoolTime, 0, false, null);\n    }\n\n    public override void GameUpdate(Skill skill)\n    {\n        Monster monster = skill.Owner as Monster;\n        if (monster == null) return;\n\n        if (!skill.CoolTimer.IsCoolComp(SkillId)) return;\n        if (!CanUseSkill(monster)) return;\n        if (!monster.TryStartSkill()) return;\n\n        skill.CoolTimer.RefreshCool(SkillId);\n        monster.StartCoroutine(RunSkill(monster, skill));\n    }\n\n    /// <summary>\n    /// 쿨타임이 다 됐을 때 스킬을 발동할지 여부. (ex. RangeSkill의 사거리 체크)\n    /// </summary>\n    protected virtual bool CanUseSkill(Monster monster) => true;\n\n    private IEnumerator RunSkill(Monster monster, Skill skill)\n    {\n        yield return SkillRoutine(monster, skill);\n        monster.EndSkill();\n    }\n\n    /// <summary>\n    /// 스킬의 실제 동작. 종료 시 EndSkill()은 베이스에서 자동 호출하므로 구현부에서 호출할 필요 없음.\n    /// </summary>\n    protected abstract IEnumerator SkillRoutine(Monster monster, Skill skill);\n}"
     },
     {
      "title": "자식 스킬 예: 범위 공격",
      "file": "RangeSkill.cs",
      "lines": [
       [
        16,
        66
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Skill/RangeSkill.cs#L16-L66"
      ],
      "code": "protected override bool CanUseSkill(Monster monster)\n{\n    Player player = GameManager.m_Instance.Player;\n    if (player == null) return false;\n\n    float distance = (monster.Position - player.Position).magnitude;\n    return distance <= m_range;\n}\n\nprotected override IEnumerator SkillRoutine(Monster monster, Skill skill)\n{\n\n    // 스킬 중 이동 정지\n    monster.MonsterMove.MonsterAttackSkill();\n    monster.StopMoving();\n\n    // 범위 반경 오브젝트 활성화\n    GameObject indicator = ObjectPoolManager.m_Instance.GetObject(Prefab);\n    indicator.transform.position = monster.Position;\n    monster.SetActiveIndicator(indicator);\n\n    float scale = m_range / m_baseSpriteRadius;\n    indicator.transform.localScale = Vector3.one * scale;\n\n    // 딜레이\n    yield return new WaitForSeconds(m_WarningDelay);\n\n    // 범위 오브젝트 반납\n    ObjectPoolManager.m_Instance.PushObject(indicator);\n    monster.ClearActiveIndicator();\n    SoundManager.m_Instance.PlaySfx(m_audioRangeSkill);\n\n    if (GameManager.m_Instance.Player == null)\n    {\n        monster.ResumeMoving();\n        yield break;\n    }\n\n    // 데미지 판정\n    float distance = (monster.Position - GameManager.m_Instance.Player.Position).magnitude;\n\n    if (distance <= m_range)\n    {\n        Debug.Log($\"[RangeSkill 데미지] 시각: {Time.time}\");\n        DamageInfo info = new DamageInfo { Dmg = Damage };\n        GameManager.m_Instance.Player.TakeDamage(info);\n    }\n\n    // 이동 재개\n    monster.ResumeMoving();\n}"
     },
     {
      "title": "스킬 구조 통일 커밋: 변경량",
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/commit/02325ab27dda24b0dd99369e7e84d86221098710"
      ],
      "note": "커밋 02325ab · 몬스터 본체에 있던 대시 동작을 대시 스킬로 옮기고, 두 스킬의 조건 확인을 부모 클래스로 모음",
      "code": "// 파일별 변경량 (+추가 / -삭제)\nMonster.cs           | +2  -57  (대시 동작 · 대시 코루틴 제거)\nMonsterSkillData.cs  | +47      (새 부모 클래스)\nDashSkill.cs         | +37 -22  (조건 확인 제거, 대시 동작만)\nRangeSkill.cs        | +18 -26  (조건 확인 제거, 사거리 조건 + 동작만)"
     }
    ]
   },
   {
    "what": "근접 공격 · 피격 처리 (풀 재사용)",
    "desc": [
     "사거리 안에서 주기적으로 근접 공격하고, 맞으면 잠깐 색이 바뀌며, 죽으면 **오브젝트 풀에 반납**되어 재사용되는 몬스터 본체"
    ],
    "req": [
     "[R1] 플레이어가 사거리 안에 **계속 머물 때만 1초마다** 피해 (스치고 지나가면 피해 없음)",
     "[R2] 연달아 맞아도 피격 색 이펙트가 겹치지 않고 **마지막 피격 기준 0.3초** 유지",
     "[R3] 몬스터가 대량으로 생기고 죽어도 **매번 새로 만들거나 파괴하지 않음**",
     "[R4] 재사용된 몬스터에 **이전 상태가 남지 않음** (체력 · 공격 타이머 · 스킬 상태 · 피격 색 · 범위 표시)"
    ],
    "choice": [
     [
      "죽을 때 파괴하는 대신, **팀 공용 오브젝트 풀에 반납**",
      [
       "파괴 후 새로 만들면 몬스터 수만큼 생성 · 파괴 비용과 가비지가 생겨 R3을 만족하지 못함",
       "재사용하면 이전 상태가 남는 문제(R4)가 새로 생김 → 켜질 때마다 상태를 다시 채우는 초기화를 둠"
      ]
     ],
     [
      "피격 이펙트: 진행 중인 이펙트를 **멈추고 새로 시작**",
      [
       "이전 이펙트를 그대로 두면 먼저 끝난 이펙트가 원래 색으로 되돌려, 마지막 피격의 색 변화가 0.3초보다 짧게 보임 (R2를 만족하지 못함)"
      ]
     ]
    ],
    "impl": [
     "근접 공격: 매 프레임 플레이어와의 거리를 재서, 사거리 안이면 타이머를 쌓고 1초가 되면 피해 후 0으로, 사거리를 벗어나면 0으로 초기화",
     "피격: 체력을 깎고 0 이하면 사망, 아니면 0.3초 색 변경 이펙트 + 피격음",
     "사망: 사망 알림(팀원 시스템이 경험치 · 아이템 · 스테이지 진행 처리) → 원래 색 복구 → 남아 있는 범위 표시 반납 → 몬스터 반납",
     "재사용 초기화: 켜질 때 체력 · 공격력 · 이동속도를 기본값으로, 공격 타이머와 ‘스킬 사용 중’ 표시를 초기화 (이동 배율 · 방향 고정은 이동 스크립트가 켜질 때 초기화)"
    ],
    "result": [
     "[R1] 사거리 안에 1초 이상 머물 때만 1초 간격으로 피해, 벗어나면 **타이머 초기화**",
     "[R2] 연속 피격 시 이전 이펙트를 멈추고 다시 시작해 **마지막 피격 기준 0.3초** 유지",
     "[R3] 죽을 때 **파괴 대신 풀 반납**, 스폰은 풀에서 꺼내 재사용",
     "[R4] 체력 · 공격 타이머 · 스킬 상태 · 피격 색 · 범위 표시를 재사용 전에 복구 (이동 배율 누락은 트러블 슈팅 3에서 수정)"
    ],
    "limit": [
     "스킬 쿨타임은 몬스터가 처음 만들어질 때 한 번만 설정되고 **재사용 때 초기화되지 않음** → 이전에 남은 쿨타임을 이어받아 스폰 직후 바로 스킬을 쓸 수 있음. 켜질 때 쿨타임도 초기화 필요"
    ],
    "code": [
     {
      "title": "근접 공격",
      "file": "Monster.cs",
      "lines": [
       [
        138,
        160
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Monster.cs#L138-L160"
      ],
      "code": "// ======== 기본 근접 공격 ========\nprivate void CheckAttack()\n{\n    Player target = GameManager.m_Instance.Player;\n    if (target == null) return;\n    Vector2 fiff = target.Position - transform.position;\n    float len = fiff.magnitude;\n    if(len < m_SOMonsterInfo.BaseAttackRange)\n    {\n        m_curAttackTime += Time.deltaTime;\n        if (m_curAttackTime >= m_baseAttackTime)\n        {\n            m_baseDamageInfo.Dmg = m_monsterInfo.Attack;\n            Debug.Log($\"[근접 공격 데미지] 시각: {Time.time}\");\n            GameManager.m_Instance.Player.TakeDamage(m_baseDamageInfo);\n            m_curAttackTime = 0.0f;\n        }\n    }\n    else\n    {\n        m_curAttackTime = 0.0f;\n    }\n}"
     },
     {
      "title": "피격 · 색 이펙트",
      "file": "Monster.cs",
      "lines": [
       [
        85,
        109
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Monster.cs#L85-L109"
      ],
      "code": "public void TakeDamage(DamageInfo _damage)\n{\n    m_monsterInfo.HP -= _damage.Dmg;\n\n    if(IsDead())\n    {\n        Die();\n    }\n    else\n    {\n        if (m_hitCoroutine != null)\n            StopCoroutine(m_hitCoroutine);\n        m_hitCoroutine = StartCoroutine(HitEffect());\n        SoundManager.m_Instance.PlaySfx(m_audioDamaged);\n    }\n}\n\nprivate IEnumerator HitEffect()\n{\n    m_renderer.color = m_changeColor;\n    yield return m_waitTime;\n    m_renderer.color = m_originColor;\n\n    m_hitCoroutine = null;\n}"
     },
     {
      "title": "재사용 초기화 · 사망 시 반납",
      "file": "Monster.cs",
      "lines": [
       [
        67,
        75
       ],
       [
        116,
        130
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Monster.cs#L67-L75",
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/7aaf64ae15ca7de0194ffc7a8b4bbcdfd31e3b67/Assets/heejin/Script/Monster.cs#L116-L130"
      ],
      "code": "private void OnEnable()\n{\n    m_monsterInfo.Attack = m_SOMonsterInfo.BaseAttack;\n    m_monsterInfo.Speed = m_SOMonsterInfo.BaseSpeed;\n    m_monsterInfo.HP = m_SOMonsterInfo.Max_HP;\n\n    m_curAttackTime = 0.0f;\n    m_isUsingSkill = false;\n}\n\n// ...\n\nprivate void Die()\n{\n    OnMonsterDied?.Invoke(this);\n    SoundManager.m_Instance.PlaySfx(m_audioDied);\n    m_renderer.color = m_originColor;\n\n    // 죽었을때 인디케이터도 반납\n    if (m_activeIndicator != null)\n    {\n        ObjectPoolManager.m_Instance.PushObject(m_activeIndicator);\n        m_activeIndicator = null;\n    }\n\n    ObjectPoolManager.m_Instance.PushObject(gameObject);\n}"
     }
    ]
   }
  ],
  "troubles": [
   {
    "title": "몬스터 AI 이동 떨림 현상",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EB%96%A8%EB%A6%BC%ED%98%84%EC%83%81-%ED%95%B4%EA%B2%B0",
    "s": [
     "플레이어 근처에 몬스터가 모이면 **이동 방향이 계속 튀며 떨림**"
    ],
    "h": [
     "처음엔 없다가 **주변 몬스터 수가 늘수록 심해짐** → 주변 몬스터에게서 멀어지는 방향(분리 방향) 계산이 원인이라고 가정"
    ],
    "v": [
     "분리 방향 계산식(주변 몬스터마다 벡터를 더함) 자체는 처음엔 문제없다고 판단",
     "하지만 플레이어 쪽 방향은 크기 1로 고정인데, 분리 방향은 주변 몬스터 수만큼 커짐 → **분리 방향이 추적 방향을 압도**하는지 의심해 분리 방향도 크기 1로 맞춰 테스트"
    ],
    "f": [
     "분리 방향을 다 더한 뒤 **크기 1로 맞춰** 반환 → 주변 몬스터 수와 관계없이 추적 방향과 같은 크기로 합산되어 떨림이 사라짐"
    ]
   },
   {
    "title": "몬스터 스킬 중복 실행 버그",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EC%8A%A4%ED%82%AC-%EC%A4%91%EB%B3%B5-%EC%8B%A4%ED%96%89-%EB%B2%84%EA%B7%B8",
    "s": [
     "대시 · 범위 공격을 모두 가진 몬스터가 범위 공격 중(멈춘 채 범위 표시)에 대시 쿨타임이 차면, **멈춤이 풀려 달려가고 범위 표시만 제자리에 남음**"
    ],
    "h": [
     "두 스킬이 **같은 이동 배율 값을 서로 모른 채** 바꾸고 있음 → 범위 공격이 0으로 멈춰 둔 값을 대시가 덮어쓴다고 가정"
    ],
    "v": [
     "범위 공격 코루틴(이동 배율 0 → 3초 대기 → 1)과 대시 코루틴(이동 배율 2 → 지속 후 원래 값)을 대조",
     "두 스킬 모두 쿨타임만 확인하고 발동해, **상대 스킬이 실행 중인지 확인하는 코드가 없음**을 확인"
    ],
    "f": [
     "몬스터마다 **‘스킬 사용 중’ 표시**를 두고, 발동 직전 표시가 켜져 있으면 발동하지 않고 스킬이 끝나면 해제 → 한 번에 한 스킬만 실행",
     "이후 이 확인과 해제를 스킬 부모 클래스로 옮김 (구현 2)"
    ],
    "alt": [
     "대기열(Queue)로 순서대로 실행: 범위 공격처럼 쿨타임 외 **발동 조건(사거리)**이 있으면, 대기열에 들어간 시점과 실제 실행 시점의 조건이 달라질 수 있어 제외"
    ],
    "limit": [
     "스킬 사이 우선순위가 없어 **등록 순서가 앞선 스킬이 항상 먼저** 발동됨 → 스킬이 늘면 우선순위 값을 두어 고르는 방식 필요"
    ],
    "code": [
     {
      "title": "수정 커밋: 스킬 사용 중 표시",
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/commit/50dc15522c623fa9d62b3959c45936cb2ffde87a"
      ],
      "note": "커밋 50dc155 · 몬스터 본체에 표시 추가, 대시 · 범위 공격 발동 직전 확인 · 종료 시 해제",
      "code": "// Monster.cs\npublic bool TryStartSkill()\n{\n    if (m_isUsingSkill) return false;\n\n    m_isUsingSkill = true;\n    return true;\n}\n\npublic void EndSkill()\n{\n    m_isUsingSkill = false;\n}\n\n// DashSkill.cs / RangeSkill.cs: 발동 직전\nif (!monster.TryStartSkill()) return;"
     }
    ]
   },
   {
    "title": "오브젝트 풀링 재사용 시 몬스터가 멈추는 이슈",
    "link": "https://velog.io/@jinnnyjin/UnityC",
    "s": [
     "보스를 처치해도 **스테이지가 끝나지 않음**",
     "확인 결과 새로 나온 몬스터 일부가 플레이어를 쫓지 않고 **제자리에 멈춰** 있는 현상이 간헐적으로 발생"
    ],
    "h": [
     "1차 가설: 범위 공격이 이동 배율을 0으로 만든 뒤 코루틴이 끝까지 실행되지 않아 이동 재개가 안 됨 → 오류 로그가 없고 디버깅 시 재개 코드까지 정상 도달해 기각",
     "2차 가설: 멈춘 몬스터는 이동 배율이 0이고 0으로 만드는 곳은 범위 공격뿐 → **풀에서 재사용될 때 이 값이 초기화되지 않음**"
    ],
    "v": [
     "Unity에서 코루틴이 돌고 있는 오브젝트를 끄면 코루틴은 **남은 코드를 실행하지 않고 중단**됨을 확인",
     "범위 공격의 3초 대기 중 몬스터가 죽어 풀에 반납되면 이동 재개가 실행되지 않고, **이동 배율 0이 남은 채** 재사용됨",
     "대기 3초 사이에 죽는 경우에만 생기므로 간헐적으로 재현되는 것과도 일치"
    ],
    "f": [
     "몬스터 본체는 켜질 때 체력 · 공격력 · 이동속도 · ‘스킬 사용 중’ 표시를 초기화했지만, **이동 스크립트의 이동 배율 · 방향 고정 값은 빠져** 있었음",
     "이동 스크립트가 켜질 때 **이동 배율 1, 방향 고정 해제**로 초기화"
    ],
    "limit": [
     "재사용 초기화가 스크립트마다 흩어져 있어 빠뜨리기 쉬움 → 대시 잔상 · 스킬 쿨타임도 같은 이유로 아직 초기화되지 않음 (구현 2 · 3 한계). 풀에서 꺼낼 때 모든 상태를 한 곳에서 초기화하는 구조로 개선 필요"
    ],
    "code": [
     {
      "title": "수정 후: 켜질 때 이동 상태 초기화",
      "file": "MonsterAIMove.cs",
      "lines": [
       [
        47,
        51
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/2608_UnityTeamProject/blob/303d1072be1beb5759d4a0baa43e6bd381e8808c/Assets/heejin/Script/MonsterAIMove.cs#L47-L51"
      ],
      "note": "수정 커밋 303d107 기준",
      "code": "private void OnEnable()\n{\n    LockDir = false;\n    MoveWeight = 1.0f;\n}"
     }
    ]
   }
  ],
  "retro": null,
  "links": [
   [
    "GitHub (개인 포크)",
    "https://github.com/Jinnnyjin/2608_UnityTeamProject"
   ],
   [
    "GitHub (팀)",
    "https://github.com/Wanghyesung/UnityTeamProject"
   ]
  ],
  "hero": {
   "src": "img/monster/title.webp",
   "cap": "뱀파이어 서바이벌류 타이틀 화면",
   "w": 898,
   "h": 460
  },
  "role": "몬스터 시스템 전담",
  "pdf": "pdf/monster.pdf",
  "thumb": "img/monster/title.webp",
  "kind": "Unity",
  "tags": [
   "C#",
   "Git"
  ],
  "cardMeta": "팀 4인 · 2026.08 (1주) + 개인 리팩토링",
  "cardRole": "몬스터 시스템 전담",
  "cardScope": [
   "몬스터 AI 이동(추적 + 분리)",
   "원거리·대시·투사체 스킬, 애니메이션·사운드 연동",
   "팀 구조 변경(SO 데이터, BSObj, IStat)에 맞춘 리팩토링"
  ]
 },
 "infectstella": {
  "title": "InfectStella",
  "hero": {
   "src": "img/infectstella/title.webp",
   "cap": "InfectStella 타이틀 화면",
   "w": 1600,
   "h": 1000
  },
  "facts": [
   [
    "유형",
    "팀 프로젝트 (3인)"
   ],
   [
    "장르",
    "1인칭 협동 생존 · 소셜 디덕션 (멀티플레이)"
   ],
   [
    "기간",
    "2026.10.12 – 10.23 (2주)"
   ],
   [
    "역할",
    "팀장, 아이템 시스템 & 네트워크 동기화 · 상호작용 · 상점/판매 · 인게임 HUD · 에디터 툴"
   ],
   [
    "환경",
    "Unity 6000.3.6f1, Photon PUN2, Firebase (Auth / Realtime Database), Visual Studio 2026"
   ]
  ],
  "oneline": "우주 기지에서 아이템을 모아 팔아 목표 골드를 벌고 탈출하는 게임. 단, 게임 도중 한 명이 무작위로 감염자가 된다.",
  "scope": [
   "아이템 네트워크 동기화: 물리 동기화 · 생성/제거 처리",
   "아이템 구조: 컴포넌트 분리 · 상태 FSM · 인터페이스 · 데이터 SO",
   "상호작용 · 상점/판매",
   "인게임 HUD",
   "아이템 제작 에디터 툴: 콜라이더 자동 생성 · 아이콘 캡처"
  ],
  "designs": [
   {
    "what": "아이템 네트워크 동기화 (물리 동기화 · 생성/제거 처리)",
    "desc": [
     "던진 아이템의 물리와 아이템 생성 · 제거 · 골드 변경을 **모든 클라이언트에서 같은 결과**로 맞추는 동기화"
    ],
    "req": [
     "[R1] 던진 아이템이 모든 화면에서 **같은 위치 · 자세로 멈춤**",
     "[R2] 아이템이 날아가는 동안 **네트워크 전송이 없음** (아이템 수가 늘어도 트래픽이 늘지 않음)",
     "[R3] 적중 피해는 접속 인원과 관계없이 **한 번만** 들어감",
     "[R4] 판매 · 구매 · 소비로 생기는 생성 · 삭제 · 골드 변경이 **한 번만** 일어남 (같은 아이템이 두 번 팔리거나 골드가 두 번 바뀌지 않음)",
     "[R5] 방장이 나가도 맵의 아이템이 **사라지지 않음**"
    ],
    "choice": [
     [
      "위치를 계속 보내는 대신 **시작 조건만 보내고 각자 물리 계산**",
      [
       "Photon의 위치 동기화 컴포넌트(PhotonTransformView)는 움직이는 동안 계속 위치를 보내므로, 날아가는 아이템 수만큼 전송량이 늘어남 (R2를 만족하지 못함)",
       "던질 때 시작 위치 · 회전 · 힘만 한 번 보내고 각 화면이 같은 조건으로 물리를 계산, 멈춘 뒤 최종 위치만 한 번 더 보내 오차를 맞춤"
      ]
     ],
     [
      "모든 화면에서 판정하는 대신 **던진 사람 화면에서만 적중 판정**",
      [
       "모든 화면이 각자 충돌을 판정하면 같은 적중이 인원 수만큼 피해로 들어감 (R3를 만족하지 못함)",
       "던지기 신호를 받을 때 보낸 사람이 나인지 확인해 판정할 화면을 하나로 정함"
      ]
     ],
     [
      "각자 처리하는 대신 **방장(MasterClient) 한 곳에서 처리**",
      [
       "판매 구역은 모든 화면에서 같은 아이템을 감지하므로, 각자 처리하면 인원 수만큼 팔리고 골드가 더해짐 (R4를 만족하지 못함)",
       "아이템을 방 소속 오브젝트로 생성(Photon 함수 InstantiateRoomObject) → 플레이어 소유가 아니라서 방장이 나가도 남음 (R5)"
      ]
     ]
    ],
    "impl": [
     [
      "던지기 · 적중",
      [
       "던지기 신호(RPC, 전원 수신)에 시작 위치 · 회전 · 힘 3개 값 → 받는 쪽은 **자세를 먼저 맞추고** 물리를 켠 뒤 발사",
       "판정 화면만 피해 · 사용 판정, 나머지는 물리 반응과 이펙트만. 한 번 맞으면 표시를 남겨 1회만 적중, 던진 본인은 대상에서 제외"
      ]
     ],
     [
      "정지 보정",
      [
       "선속도 · 각속도가 모두 기준 이하인 상태가 **0.2초** 넘게 이어지면 정지로 판정",
       "판정 화면이 정지를 감지하면 최종 위치 · 회전을 나머지 화면에 보냄 → 그사이 누가 주운 아이템이면 무시해 손에 든 아이템이 튀지 않음"
      ]
     ],
     [
      "요청과 결과 분리",
      [
       "플레이어는 던지기 · 내려놓기를 요청만 하고, 신호를 받아 아이템 상태가 바뀐 것을 확인한 뒤 손을 비움",
       "잡기 알림은 아이템이 전체에 한 번 알리고 각 플레이어가 자기 번호만 골라 처리 → 아이템은 플레이어를 몰라도 됨"
      ]
     ],
     [
      "생성 · 제거 (방장 전용)",
      [
       "다른 클라이언트는 방장에게 요청만 보내고, 방장이 검증 → 실행 → 연출 신호를 전체에 보냄",
       "판매와 소비의 삭제를 ‘제거 표시’ 함수 하나로 통일 → **이미 표시된 아이템은 다시 처리하지 않음**",
       "구매 순서: 검증 → 빈자리 확인 → 골드 차감 → 생성 (빈자리는 아이템 레이어만 상자 범위로 검사)",
       "스폰: 스폰 지점을 Fisher-Yates 부분 셔플로 중복 없이 고르고 → 희귀도 가중치로 등급 추첨 → 그 등급 아이템 중 하나"
      ]
     ]
    ],
    "result": [
     "[R1] 클라이언트 3개 테스트에서 비행 시간 · 정지 위치 · 회전이 **모든 화면에서 일치** (트러블 슈팅 1)",
     "[R2] 던지기 1회당 RPC **2회**(출발 1 + 정지 보정 1), 비행 중 추가 전송 없음",
     "[R3] 피해 판정은 인원 수와 관계없이 **1회**",
     "[R4] 같은 아이템이 판매와 소비에 동시에 걸려도 삭제 · 골드 반영은 **1회**, 빈자리가 없으면 골드를 차감하지 않음",
     "[R5] 스폰 · 구매 아이템은 모두 방 소속으로 생성 → 방장이 바뀌어도 유지"
    ],
    "limit": [
     "PhysX는 클라이언트 간 결과가 같다고 보장하지 않아, 비행 중 궤적은 화면마다 조금씩 다를 수 있음 → **정지 보정으로 끝 위치만** 맞춤",
     "다른 화면은 RPC 지연(RTT/2)만큼 늦게 출발하고, 비행 중 움직이는 플레이어와 부딪히면 화면마다 튕기는 모습이 다를 수 있음",
     "적중은 던진 사람 화면 기준이라 다른 화면에서는 빗나간 것처럼 보일 수 있음",
     "잡기는 내 화면에 먼저 적용하므로, 두 명이 거의 동시에 같은 아이템을 잡으면 **각자 자기가 든 것으로** 보일 수 있음 → 방장 검증이 필요",
     "구매 실패(골드 부족 · 빈자리 없음) 이유를 요청한 사람에게 알려 주지 않음"
    ],
    "code": [
     {
      "title": "던지기 RPC 송수신 · 판정 화면 지정",
      "file": "ItemNetwork.cs",
      "lines": [
       [
        52,
        75
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemNetwork.cs#L52-L75"
      ],
      "code": "public void SendShoot(Vector3 startPos, Quaternion startRot, Vector3 force)\n{\n    if(!PhotonNetwork.InRoom)\n    {\n        Debug.LogWarning($\"현재 방에 들어가있지 않음\");\n        return;\n    }\n\n    photonView.RPC(nameof(RpcShoot), RpcTarget.All,startPos, startRot, force);\n}\n\n[PunRPC]\nprivate void RpcShoot(Vector3 startPos, Quaternion startRot, Vector3 force, PhotonMessageInfo info)\n{\n    Debug.Log($\"[ItemNetwork] shoot 수신: 보낸 사람 actorNumber {info.Sender.ActorNumber}, / 내가 보낸사람(판정 컴퓨터)?: {info.Sender.IsLocal}\" ,this);\n\n    if (onShootReceived == null)\n    {\n        Debug.LogError(\"[ItemNetwork] Init 안 됨, Shoot 수신 처리 불가\", this);\n        return;\n    }\n\n    onShootReceived.Invoke(startPos, startRot, force, info.Sender.ActorNumber, info.Sender.IsLocal);\n}"
     },
     {
      "title": "판정 화면에서만 적중 처리",
      "file": "ItemHit.cs",
      "lines": [
       [
        64,
        115
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemHit.cs#L64-L115"
      ],
      "code": "private void OnCollisionEnter(Collision collision)\n{\n    ...\n\n    // 활성화 상태 아니거나 이미 맞은 경우 무시\n    if (!isActive || isHit)\n        return;\n\n    // 이펙트\n    PlayHitFeedback(collision.GetContact(0).point);\n\n    // 던진사람 컴퓨터에서만 판정, 나머지 컴퓨터는 물리 반응만\n    if (!isLocalThrower)\n        return;\n\n    // 본인이 맞은 경우 무시\n    if (getOwnerActorNumber(collision.collider) == attackerActorNumber)\n        return;\n\n    isHit = true;\n\n    // 사용가능한 아이템(부활 주사기 등) 먼저 판정\n    if(usable != null && usable.TryUse(new HitContext(collision.gameObject, attackerActorNumber)))\n    {\n        Debug.Log($\"[ItemHit] Usable TryUse 사용 : {collision.gameObject.name}, 사용자 {attackerActorNumber}\", this);\n        onUsed?.Invoke();\n        return;\n    }\n\n    // 사용가능한 아이템이 아니면 공격 데미지\n    Debug.Log($\"[ItemHit] 적중: {collision.collider.name}, 데미지 {damageSource.Damage}, 공격자 {attackerActorNumber}\", this);\n\n    ...\n}"
     },
     {
      "title": "정지 판정 → 보정 송신",
      "file": "Item.cs",
      "lines": [
       [
        73,
        95
       ],
       [
        196,
        212
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/Item.cs#L73-L95",
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/Item.cs#L196-L212"
      ],
      "code": "private void FixedUpdate()\n{\n    if (CurrentState != State.Thrown && CurrentState != State.Dropped)\n        return;\n\n    if (physics.IsBelowStopThreshold())\n    {\n        stopTimer += Time.fixedDeltaTime;\n        if (stopTimer > requiredStopDuration)\n        {\n            ChangeState(State.Placed);\n            // 판정 컴퓨터만 최종 위치를 나머지에게 보냄 (자신은 이미 그 위치)\n            if (isLocalReleaser)\n            {\n                network.SendStop(transform.position, transform.rotation);\n            }\n        }\n    }\n    else\n    {\n        stopTimer = 0f;\n    }\n}\n\nprivate void ApplyStopSync(Vector3 pos, Quaternion rot)\n{\n    if (CurrentState == State.Grabbed)\n    {\n        Debug.Log($\"[Item]{data.ItemName} 정지 보정 무시: 이미 누가 들고 있음\", this);\n        return;\n    }\n\n    if (CurrentState == State.Thrown || CurrentState == State.Dropped)\n        ChangeState(State.Placed);\n\n\n    float correction = Vector3.Distance(transform.position, pos);\n    Debug.Log($\"[Item]{data.ItemName} 정지 보정: 이동 거리{correction:F3}m\", this);\n\n    transform.SetPositionAndRotation(pos, rot);\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/infectstella/sync-throw.webp",
      "cap": "던지기 동기화 흐름: 시작 조건만 보내고 비행 중 전송 없음, 정지 후 보정 1회",
      "w": 1600,
      "h": 1067
     },
     {
      "src": "img/infectstella/sync-spawn.webp",
      "cap": "생성 · 삭제 · 골드 변경 흐름: 방장 한 곳에서 검증 → 중복 방지 → 실행",
      "w": 1600,
      "h": 853
     }
    ]
   },
   {
    "what": "아이템 구조 (컴포넌트 분리 · 상태 FSM · 인터페이스 · 데이터 SO)",
    "desc": [
     "아이템이 **놓임 · 들림 · 던져짐 · 내려놓음** 상태를 오가며, 상태에 따라 물리 · 충돌 · 공격 판정이 달라지는 구조"
    ],
    "req": [
     "[R1] 판매용 일반 아이템 7종과 소비 아이템(부활 주사기)이 **같은 프리팹 구조**로 동작",
     "[R2] 상태마다 물리 · 콜라이더 · 공격 판정 설정이 **어긋나지 않음** (손에 든 아이템이 벽에 부딪히거나, 놓인 아이템에 공격 판정이 남는 일 없음)",
     "[R3] 소비 아이템을 추가할 때 **기존 코드를 고치지 않음**",
     "[R4] 아이템 수치(가격 · 공격력 · 무게 · 희귀도)와 스폰 확률은 **데이터 에셋**에서만 바꿈",
     "[R5] 모델마다 피벗 위치가 달라도 손 · 스폰 · 상점 생성 위치가 **바닥에 딱 맞음**"
    ],
    "choice": [
     [
      "한 클래스에 모두 넣는 대신 **역할별 컴포넌트 4개**",
      [
       "물리 · 적중 · 네트워크 코드가 한 클래스에 섞이면, 적중 동작만 다른 소비 아이템을 넣을 때도 전체를 고쳐야 함 (R3를 만족하지 못함)",
       "상태 관리 컴포넌트가 나머지를 초기화하면서 필요한 값과 함수만 넘겨 주므로, 컴포넌트끼리 서로를 직접 참조하지 않음"
      ]
     ],
     [
      "상황마다 설정을 바꾸는 대신 **상태 전환 한 곳에서 일괄 설정**",
      [
       "잡기 · 던지기 · 정지 코드가 각자 물리와 콜라이더를 켜고 끄면, 한 곳만 빠뜨려도 상태와 설정이 어긋남 (R2를 만족하지 못함)",
       "상태 전환 함수 하나가 물리 · 콜라이더 · 공격 판정을 함께 정하므로, 상태가 맞으면 설정도 맞음"
      ]
     ],
     [
      "아이템 종류로 분기하는 대신 **‘사용 가능’ 인터페이스**",
      [
       "적중 처리에서 아이템 종류를 검사하면 소비 아이템이 늘 때마다 그 분기를 고쳐야 함 (R3를 만족하지 못함)",
       "적중 처리는 이 인터페이스가 붙어 있는지만 확인 → 새 소비 아이템은 인터페이스를 구현한 컴포넌트 하나만 추가"
      ]
     ],
     [
      "모델마다 보정값을 넣는 대신 **콜라이더로 바닥 중심 계산**",
      [
       "보정값을 손으로 넣으면 모델을 바꿀 때마다 다시 맞춰야 함",
       "콜라이더 범위에서 바닥면 가운데를 계산해 한 값을 4곳에서 같이 쓰면, 모델과 관계없이 위치가 맞음 (R5)"
      ]
     ]
    ],
    "impl": [
     [
      "역할별 컴포넌트 4개",
      [
       {
        "table": {
         "head": [
          "컴포넌트",
          "역할"
         ],
         "rows": [
          [
           "상태 관리",
           "상태 전환, 나머지 컴포넌트 초기화 · 연결"
          ],
          [
           "물리",
           "물리 켜기/끄기 · 콜라이더 켜기/끄기 · 정지 판정"
          ],
          [
           "적중",
           "적중 판정 · 소비 아이템 사용 (피해 적용은 팀원이 만든 피해 컴포넌트와 연동)"
          ],
          [
           "네트워크",
           "RPC 송수신만 담당"
          ]
         ]
        }
       },
       "초기화: 상태 관리 컴포넌트가 깨어날 때 나머지를 **직접 차례로 초기화** → Unity가 컴포넌트 깨우는 순서(Awake)를 보장하지 않는 문제 회피",
       "던지기 · 내려놓기 · 정지 보정을 실행하는 함수는 공개하지 않고 네트워크 컴포넌트에만 넘김 → **RPC를 받았을 때만** 실행됨",
       "잡기는 내 화면에 먼저 적용하고, 팀원이 만든 플레이어 RPC가 다른 화면에 전달"
      ]
     ],
     [
      "상태별 설정 (전환 함수 한 곳에서)",
      [
       {
        "table": {
         "head": [
          "상태",
          "물리",
          "콜라이더",
          "공격 판정"
         ],
         "rows": [
          [
           "놓임 (Placed)",
           "끔 (Kinematic)",
           "ON (시선 레이 대상)",
           "OFF"
          ],
          [
           "들림 (Grabbed)",
           "끔 (Kinematic)",
           "OFF",
           "OFF"
          ],
          [
           "내려놓음 (Dropped)",
           "켬",
           "ON",
           "OFF"
          ],
          [
           "던져짐 (Thrown)",
           "켬",
           "ON",
           "ON"
          ]
         ]
        }
       },
       "잡기는 ‘놓임’ 상태에서만 허용 → 날아가는 중이거나 누가 든 아이템은 잡을 수 없음"
      ]
     ],
     [
      "상호작용 대상 인터페이스 3종",
      [
       "줍는 대상(아이템) / 사용하는 대상(문 · 상점 · 탈출 버튼) / 적중 시 사용되는 소비 아이템",
       "소비 아이템은 사용에 성공하면 사라지고, 실패하면(예: 살아 있는 사람에게 맞음) 일반 아이템처럼 피해를 주고 다시 주울 수 있음"
      ]
     ],
     [
      "데이터 에셋 (ScriptableObject)",
      [
       "아이템 데이터: 이름 · 희귀도 · 가격 · 공격력 · 무게 (무게는 물리 질량에 반영)",
       "스폰 테이블: 희귀도별 가중치 + 아이템 목록, Tier1~3 테이블을 구역별로 연결"
      ]
     ],
     [
      "피벗과 무관한 바닥 중심",
      [
       "콜라이더 상자의 꼭짓점 8개를 아이템 루트 기준 좌표로 바꿔, **똑바로 세웠을 때의 바닥면 가운데**를 계산",
       "배치 식: 루트 위치 = 기준점 − 회전 × 바닥 중심 → 손 위치 · 놓기/던지기 시작 위치 · 스폰 지점 · 상점 생성 지점 4곳에서 같은 식 사용"
      ]
     ]
    ],
    "result": [
     "[R1] 아이템 **8종**(일반 7 + 부활 주사기)이 모두 같은 기본 프리팹(Item_Base)의 Variant",
     "[R2] 상태 설정 지점 **1곳** → 손에 든 아이템은 충돌하지 않고, 공격 판정은 던져진 동안에만 켜짐",
     "[R3] 부활 주사기 추가 커밋에서 바뀐 코드는 **주사기 컴포넌트 1개뿐** (적중 처리 연결은 인터페이스 도입 때 1회)",
     "[R4] 수치 · 스폰 확률 조정은 데이터 에셋만 수정, 구역별로 Tier1~3 테이블 교체",
     "[R5] 모델별 보정값 없이 손 · 스폰 · 상점 위치가 모두 바닥에 맞음"
    ],
    "code": [
     {
      "title": "컴포넌트 초기화 · 콜백 연결",
      "file": "Item.cs",
      "lines": [
       [
        36,
        71
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/Item.cs#L36-L71"
      ],
      "code": "private void Awake()\n{\n    if (data == null)\n    {\n        Debug.LogError($\"{gameObject.name} ItemDataSO가 연결되지 않음\", this);\n        gameObject.SetActive(false);\n        return;\n    }\n\n    // 아이템 물리 Init\n    physics = GetComponent<ItemPhysics>();\n    if (!physics.Init(data.Weight))\n    {\n        Debug.LogError($\"{gameObject.name} 켜진 콜라이더가 없음\", this);\n        gameObject.SetActive(false);\n        return;\n    }\n\n    ...\n\n    // 네트워크\n    network = GetComponent<ItemNetwork>();\n    network.Init(ExecuteShoot, ApplyStopSync, ExecuteDrop, TryMarkRemoved);\n\n    // ItemHit\n    hit = GetComponent<ItemHit>();\n    hit.Init(network.GetOwnerActorNumber, data, OnUsed);\n\n    ChangeState(State.Placed);\n}"
     },
     {
      "title": "상태 전환",
      "file": "Item.cs",
      "lines": [
       [
        99,
        149
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/Item.cs#L99-L149"
      ],
      "code": "private void ChangeState(State newState)\n{\n    ...\n\n    State prevState = CurrentState;\n    CurrentState = newState;\n\n    switch (newState)\n    {\n        case State.Placed:\n            physics.SetPhysics(false);\n            physics.SetColliders(true); // 레이캐스트 대상\n            hit.Deactivate(); // 히트박스 꺼짐\n            ...\n            break;\n\n        case State.Grabbed:\n            physics.SetPhysics(false);\n            physics.SetColliders(false); // 몸, 벽이랑 부딪히지 않게\n            hit.Deactivate();\n            break;\n\n        case State.Dropped:\n            physics.SetColliders(true);\n            physics.SetPhysics(true);\n            hit.Deactivate();\n            stopTimer = 0f;\n            break;\n\n        case State.Thrown:\n            physics.SetColliders(true);\n            physics.SetPhysics(true);\n            hit.Activate(shooterActorNumber, isLocalReleaser);\n            stopTimer = 0f;\n            break;\n\n        default:\n            Debug.LogError($\"[Item] {data.ItemName} 처리하지 않는 상태 {newState}\", this);\n            break;\n    }\n\n    ...\n}"
     },
     {
      "title": "소비 아이템 사용 우선 판정",
      "file": "ItemHit.cs",
      "lines": [
       [
        87,
        93
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemHit.cs#L87-L93"
      ],
      "code": "// 사용가능한 아이템(부활 주사기 등) 먼저 판정\nif(usable != null && usable.TryUse(new HitContext(collision.gameObject, attackerActorNumber)))\n{\n    Debug.Log($\"[ItemHit] Usable TryUse 사용 : {collision.gameObject.name}, 사용자 {attackerActorNumber}\", this);\n    onUsed?.Invoke();\n    return;\n}"
     },
     {
      "title": "부활 주사기: 인터페이스 구현 컴포넌트 1개",
      "file": "ReviveSyringe.cs",
      "lines": [
       [
        3,
        23
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ReviveSyringe.cs#L3-L23"
      ],
      "code": "public class ReviveSyringe : MonoBehaviour, IUsable\n{\n    public bool TryUse(HitContext hitContext)\n    {\n        if (!hitContext.Target.TryGetComponent<PlayerController>(out PlayerController controller))\n            return false;\n\n        if (!Revive(controller))\n            return false;\n\n        Debug.Log($\"[ReviveSyringe] {hitContext.Target.name} 부활\");\n        return true;\n    }\n\n    private bool Revive(PlayerController targetController)\n    {\n\n        return targetController.TryRevive();\n\n    }\n}"
     },
     {
      "title": "바닥 중심 계산",
      "file": "ColliderBoundsUtil.cs",
      "lines": [
       [
        11,
        62
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/ColliderBoundsUtil.cs#L11-L62"
      ],
      "code": "public static bool TryGetUprightBottomCenter(Transform root, Collider[] colliders, out Vector3 bottomCenter)\n{\n    bottomCenter = Vector3.zero;\n\n    Vector3 min = Vector3.positiveInfinity;\n    Vector3 max = Vector3.negativeInfinity;\n    bool found = false;\n\n    foreach (Collider col in colliders)\n    {\n        if (!col.enabled) continue;\n\n        if (!TryGetLocalBox(col, out Bounds localBounds))\n            return false;\n\n        Transform colliderTransform = col.transform;\n        Vector3 center = localBounds.center;\n        Vector3 extents = localBounds.extents;\n\n        // 로컬 상자 꼭짓점 8개 (축마다 -절반 / +절반)\n        for (int sx = -1; sx <= 1; sx += 2)\n        for (int sy = -1; sy <= 1; sy += 2)\n        for (int sz = -1; sz <= 1; sz += 2)\n        {\n            Vector3 localCorner = center + new Vector3(sx * extents.x, sy * extents.y, sz * extents.z);\n\n            // 콜라이더 기준 → 월드 → 루트 기준\n            // 루트 회전이 되돌려져 놓인 자세와 무관하게 \"똑바로 선 기준\"이 됨\n            Vector3 worldCorner = colliderTransform.TransformPoint(localCorner);\n            Vector3 rootCorner = root.InverseTransformPoint(worldCorner);\n\n            min = Vector3.Min(min, rootCorner);\n            max = Vector3.Max(max, rootCorner);\n        }\n\n        found = true;\n    }\n\n    if (!found)\n        return false;\n\n    bottomCenter = new Vector3((min.x + max.x) * 0.5f, min.y, (min.z + max.z) * 0.5f);\n    return true;\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/infectstella/prefab-item.webp",
      "cap": "일반 아이템 프리팹",
      "w": 535,
      "h": 286
     },
     {
      "src": "img/infectstella/prefab-syringe.webp",
      "cap": "부활 주사기 프리팹: 일반 아이템과 같은 구조에 컴포넌트 하나만 추가",
      "w": 537,
      "h": 307
     },
     {
      "src": "img/infectstella/data-assets.webp",
      "cap": "데이터 에셋: 아이템 수치(왼쪽)와 구역별 스폰 확률 테이블(오른쪽)",
      "w": 1033,
      "h": 614
     }
    ],
    "limit": [
     "바닥 중심 계산은 **상자 · 메시 콜라이더만** 지원 → 구 · 캡슐 콜라이더를 쓰면 계산에 실패해 아이템이 꺼짐. 콜라이더 종류별 범위 계산을 추가해야 함"
    ]
   },
   {
    "what": "아이템 제작 에디터 툴 (콜라이더 자동 생성 · 아이콘 캡처)",
    "desc": [
     "새 아이템 모델을 넣을 때 필요한 **콜라이더와 HUD 아이콘을 에디터 메뉴로 생성**하는 툴"
    ],
    "req": [
     "[R1] 새 아이템을 추가할 때 콜라이더 만들기와 아이콘 촬영 · 편집 · 연결을 **손으로 반복하지 않음**",
     "[R2] 모든 아이콘이 **같은 각도 · 같은 구도**로 나옴 (HUD 톤 통일)",
     "[R3] 콜라이더 툴의 결과를 **Ctrl + Z로 되돌릴 수 있음**",
     "[R4] 아이콘 촬영이 **작업 중인 씬을 바꾸지 않음**"
    ],
    "choice": [
     [
      "상자 하나로 통일하는 대신 **Box · Convex 두 방식**",
      [
       "상자 하나는 휘거나 울퉁불퉁한 모양의 빈 공간까지 덮어, 바닥에 놓으면 뜨거나 엉뚱한 곳에 부딪힘",
       "단순한 모양은 상자 1개, 불규칙한 모양은 메시마다 볼록(Convex) 메시 콜라이더 → 물리로 던지는 아이템은 Unity 규칙상 볼록 메시만 쓸 수 있음"
      ]
     ],
     [
      "열린 씬에서 찍는 대신 **분리된 미리보기 씬에서 촬영**",
      [
       "열린 씬에 아이템 · 카메라 · 조명을 놓고 찍으면 씬의 조명과 다른 오브젝트가 같이 찍히고, 씬이 수정된 상태로 남음 (R4를 만족하지 못함)",
       "에디터가 제공하는 빈 미리보기 씬에 복사본 · 카메라 · 조명을 넣고 찍은 뒤 씬째 닫음 (처음 쓴 PreviewRenderUtility는 크래시가 나서 교체 → 트러블 슈팅 2)"
      ]
     ]
    ],
    "impl": [
     [
      "콜라이더 자동 생성 (메뉴 Tools/Item/Model 콜라이더 생성 · Model Convex 콜라이더 생성)",
      [
       "Box: 모델 아래 보이는 렌더러 범위를 모두 합쳐 상자 콜라이더 1개",
       "Convex: 메시마다 콜라이더 전용 자식(Col_)을 만들어 메시와 같은 자세로 맞춘 뒤 볼록 메시 콜라이더",
       "두 방식이 한 아이템에 섞이면 중단, 메시 자식에 잘못 붙은 콜라이더 · 빌드에서 문제될 수 있는 메시 설정(Read/Write 꺼짐)은 경고",
       "모든 생성 · 삭제를 에디터 **되돌리기 기록(Undo)**에 남김"
      ]
     ],
     [
      "아이콘 캡처 (메뉴 Tools/Item/Capture Icons, 여러 프리팹 한 번에)",
      [
       "렌더러 범위에 맞춰 직교 카메라 크기 · 거리를 자동 계산 → 고정 각도(위 30° · 옆 45°)에서 투명 배경 **256 × 256** PNG 저장",
       "저장한 PNG를 UI용 Sprite로 임포트 설정한 뒤, 아이템 데이터의 아이콘 칸에 자동 연결",
       "예외가 나도 미리보기 씬과 렌더 텍스처는 반드시 정리 (try/finally)"
      ]
     ]
    ],
    "result": [
     "[R1] 신규 아이템 준비: 콜라이더 수작업 + 아이콘 촬영 · 편집 · 연결 → **메뉴 2번 실행**",
     "[R2] 아이템 8종 아이콘을 같은 각도 · 구도로 일괄 생성",
     "[R3] 콜라이더 생성 · 삭제는 Ctrl + Z로 되돌릴 수 있음 (아이콘 PNG 파일 저장은 되돌리기 대상이 아님)",
     "[R4] 촬영 후 열린 씬에 **남는 오브젝트 0개**"
    ],
    "code": [
     {
      "title": "Convex 콜라이더 생성",
      "file": "ItemColliderFitter.cs",
      "lines": [
       [
        83,
        141
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Editor/ItemColliderFitter.cs#L83-L141"
      ],
      "code": "private static void FitConvexColliders()\n{\n    if (!TryGetModel(out GameObject selected, out Transform model))\n        return;\n\n    // Box 방식(Model에 직접 붙인 콜라이더)과 섞이지 않게 중단\n    if (model.GetComponent<Collider>() != null)\n    {\n        Debug.LogWarning($\"[ItemColliderFitter] {selected.name}: Model에 콜라이더가 이미 있음 (Box 방식). 지우고 다시 실행\", model);\n        return;\n    }\n\n    // 메시 목록을 먼저 모음 (아래에서 Col_ 자식을 지우고 만들기 때문에, 순회 중에 자식 목록이 바뀌지 않도록)\n    MeshFilter[] filters = model.GetComponentsInChildren<MeshFilter>();   // 메시 데이터를 가진 컴포넌트. 기본값: 꺼진 오브젝트 제외\n    if (filters.Length == 0)\n    {\n        Debug.LogWarning($\"[ItemColliderFitter] {selected.name}: Model 아래 MeshFilter 없음\", model);\n        return;\n    }\n\n    WarnMeshChildColliders(model);\n    RemoveColliderChildren(model);\n\n    // 실제로 만든 콜라이더 수 (로그용)\n    int created = 0;\n    foreach (MeshFilter filter in filters)\n    {\n        Mesh mesh = filter.sharedMesh;                         // 에셋 원본 메시 참조 (mesh 프로퍼티는 복사본을 만들어 에셋 연결이 끊기므로 사용 안 함)\n        if (mesh == null)\n            continue;\n\n        Renderer renderer = filter.GetComponent<Renderer>();   // 같은 오브젝트의 렌더러\n        // 화면에 안 보이는 메시는 제외\n        if (renderer != null && !renderer.enabled)\n            continue;\n\n        GameObject colObj = new GameObject(COLLIDER_PREFIX + filter.name);   // 콜라이더 전용 오브젝트\n        colObj.transform.SetParent(model, false);\n        // 새로 만든 오브젝트를 되돌리기 대상으로 기록 (Ctrl+Z 시 삭제됨)\n        Undo.RegisterCreatedObjectUndo(colObj, UNDO_NAME);\n\n        // 메시 자식과 같은 월드 자세로 맞춤 → 외형과 콜라이더가 정확히 겹침\n        colObj.transform.SetPositionAndRotation(filter.transform.position, filter.transform.rotation);\n        colObj.transform.localScale = filter.transform.lossyScale;            // Model 스케일이 1이라 월드 스케일 = Model 기준 로컬 스케일\n\n        MeshCollider meshCol = colObj.AddComponent<MeshCollider>();\n        meshCol.sharedMesh = mesh;\n        meshCol.convex = true;\n\n        if (!mesh.isReadable)   // 임포트 설정 Read/Write 꺼짐 → 스케일 조건에 따라 빌드에서 문제될 수 있음\n        {\n            Debug.LogWarning($\"[ItemColliderFitter] {filter.name}: 메시 Read/Write 꺼짐. 빌드에서 콜라이더 확인 필요\", filter);\n        }\n\n        created++;\n    }\n\n    Debug.Log($\"[ItemColliderFitter] {selected.name}: Convex 콜라이더 {created}개 생성\", model);\n}"
     },
     {
      "title": "미리보기 씬 촬영",
      "file": "ItemIconCapturer.cs",
      "lines": [
       [
        55,
        120
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Editor/ItemIconCapturer.cs#L55-L120"
      ],
      "code": "private static bool TryCapture(GameObject prefab, out string path)\n{\n    path = $\"{ICON_FOLDER}/Icon_{prefab.name}.png\";\n\n    // 미리보기 전용 씬 (열린 씬과 분리, 닫으면 안의 오브젝트도 같이 정리됨)\n    Scene previewScene = EditorSceneManager.NewPreviewScene();\n    RenderTexture renderTexture = null;\n    Texture2D texture = null;\n\n    try\n    {\n        // 프리팹 복사본을 미리보기 씬에 생성 (에디터 모드라 Item.Awake 등은 실행되지 않음)\n        GameObject instance = (GameObject)PrefabUtility.InstantiatePrefab(prefab, previewScene);\n\n        if (!TryGetRendererBounds(instance, out Bounds bounds))\n        {\n            Debug.LogWarning($\"[ItemIconCapturer] 렌더러 없음: {prefab.name}\", prefab);\n            return false;\n        }\n\n        // 카메라: 미리보기 씬에 두고, 그 씬만 그리도록 지정\n        GameObject cameraObject = new GameObject(\"IconCamera\");\n        SceneManager.MoveGameObjectToScene(cameraObject, previewScene);\n        Camera camera = cameraObject.AddComponent<Camera>();\n        camera.enabled = false;          // 자동으로 그리지 않고, 아래에서 한 번만\n        camera.scene = previewScene;\n        SetupCamera(camera, bounds);\n\n        // 조명: 미리보기 씬에는 기본 조명이 없음\n        GameObject lightObject = new GameObject(\"IconLight\");\n        SceneManager.MoveGameObjectToScene(lightObject, previewScene);\n        Light light = lightObject.AddComponent<Light>();\n        light.type = LightType.Directional;\n        lightObject.transform.rotation = Quaternion.Euler(50f, -30f, 0f);\n\n        renderTexture = new RenderTexture(ICON_SIZE, ICON_SIZE, 24, RenderTextureFormat.ARGB32);\n        camera.targetTexture = renderTexture;\n        camera.Render();\n\n        RenderTexture previousActive = RenderTexture.active;\n        RenderTexture.active = renderTexture;\n\n        texture = new Texture2D(ICON_SIZE, ICON_SIZE, TextureFormat.RGBA32, false);\n        texture.ReadPixels(new Rect(0, 0, ICON_SIZE, ICON_SIZE), 0, 0);\n        texture.Apply();\n\n        RenderTexture.active = previousActive;\n        camera.targetTexture = null;\n\n        Directory.CreateDirectory(ICON_FOLDER);\n        File.WriteAllBytes(path, texture.EncodeToPNG());\n        AssetDatabase.ImportAsset(path);\n\n        return true;\n    }\n    finally\n    {\n        // 씬을 닫으면 복사본·카메라·조명이 함께 사라짐\n        EditorSceneManager.ClosePreviewScene(previewScene);\n\n        if (renderTexture != null)\n            Object.DestroyImmediate(renderTexture);\n        if (texture != null)\n            Object.DestroyImmediate(texture);\n    }\n}"
     },
     {
      "title": "아이템 데이터에 아이콘 자동 연결",
      "file": "ItemIconCapturer.cs",
      "lines": [
       [
        188,
        215
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Editor/ItemIconCapturer.cs#L188-L215"
      ],
      "code": "private static bool TryAssignIcon(Item item, string path)\n{\n    if (item.ItemData == null)\n    {\n        Debug.LogWarning($\"[ItemIconCapturer] ItemData 없음: {item.name}\", item);\n        return false;\n    }\n\n    Sprite sprite = AssetDatabase.LoadAssetAtPath<Sprite>(path);\n    if (sprite == null)\n    {\n        Debug.LogWarning($\"[ItemIconCapturer] Sprite 로드 실패: {path}\");\n        return false;\n    }\n\n    SerializedObject serializedData = new SerializedObject(item.ItemData);\n    SerializedProperty iconProperty = serializedData.FindProperty(\"icon\");   // ItemDataSO의 필드 이름\n    if (iconProperty == null)\n    {\n        Debug.LogWarning(\"[ItemIconCapturer] ItemDataSO에 'icon' 필드 없음 (이름이 바뀌었는지 확인)\", item.ItemData);\n        return false;\n    }\n\n    iconProperty.objectReferenceValue = sprite;\n    serializedData.ApplyModifiedProperties();   // 값 반영 + Undo 기록 + 저장 필요 표시\n\n    return true;\n}"
     }
    ],
    "limit": [
     "Convex 방식으로 만든 콜라이더 자식은 **기본 레이어**로 생성됨 → 판매 구역이 감지하도록 Item 레이어를 손으로 바꿔야 함 (부활 주사기 프리팹도 손으로 지정). 생성할 때 레이어까지 지정하도록 개선 필요"
    ],
    "imgs": [
     {
      "src": "img/infectstella/collider-undo.webp",
      "cap": "메뉴 실행으로 콜라이더 생성 → Ctrl + Z로 되돌리기",
      "w": 900,
      "h": 518
     },
     {
      "src": "img/infectstella/icons-grid.webp",
      "cap": "아이콘 일괄 생성 결과 (8종, 같은 각도 · 구도)",
      "w": 860,
      "h": 496
     },
     {
      "src": "img/infectstella/collider-layer.webp",
      "cap": "생성된 콜라이더 자식: 기본 레이어로 만들어져 Item 레이어로 손으로 바꿔야 함 (한계)",
      "w": 829,
      "h": 330
     }
    ]
   },
   {
    "what": "이벤트 기반 상호작용 & HUD",
    "desc": [
     "시선 앞의 아이템 · 오브젝트(문, 상점, 탈출 버튼)를 감지해 **정보창과 키 안내**를 띄우고, 들고 있는 아이템 · 체력 · 감염 상태 · 탈출 결과를 HUD에 표시"
    ],
    "req": [
     "[R1] UI는 보고 있는 대상이나 상태가 **바뀔 때만** 갱신",
     "[R2] 새 상호작용 오브젝트를 추가하면 **HUD 안내와 E키 상호작용이 따로 작업 없이** 연결",
     "[R3] 플레이어 코드는 **UI를 모름** (UI를 바꾸거나 빼도 플레이어 코드 수정 없음)"
    ],
    "choice": [
     [
      "UI가 매 프레임 플레이어를 읽는 대신 **플레이어의 변경 이벤트를 UI가 구독**",
      [
       "UI가 매 프레임 플레이어 상태를 읽으면 바뀌지 않아도 계속 갱신하고 (R1), 반대로 플레이어가 UI를 직접 부르면 UI를 알아야 함 (R3)",
       "플레이어는 ‘보는 대상 바뀜’ · ‘든 아이템 바뀜’ 이벤트만 보내고, 각 UI 화면이 이를 구독"
      ]
     ],
     [
      "오브젝트 종류마다 분기하는 대신 **‘상호작용 오브젝트’ 인터페이스**",
      [
       "입력 처리와 HUD가 문 · 상점 · 버튼을 종류별로 검사하면 오브젝트가 늘 때마다 분기를 추가해야 함 (R2를 만족하지 못함)",
       "인터페이스가 안내 문구 · 설명 · 가능 여부 · 실행 함수를 갖고 있어, 입력 처리와 HUD는 인터페이스만 보고 동작"
      ]
     ]
    ],
    "impl": [
     [
      "시선 탐지",
      [
       "모든 이동이 끝난 뒤(LateUpdate) 시선 방향으로 레이를 쏴 대상을 찾고, **대상이 바뀔 때만** 이벤트 발생",
       "줍는 대상(아이템)을 먼저 찾고 없으면 상호작용 오브젝트를 찾음 → E키 하나에서 내려놓기 / 줍기 / 상호작용 순으로 분기"
      ]
     ],
     [
      "대상은 그대로인데 상태만 바뀌는 경우",
      [
       "예: 보고 있던 아이템을 다른 사람이 집음 → 키 안내 화면이 ‘잡을 수 있음’ 값 하나만 매 프레임 비교해, 바뀔 때만 문구 갱신"
      ]
     ],
     [
      "HUD 연결",
      [
       "‘든 아이템 바뀜’ 이벤트는 모든 화면의 모든 플레이어에서 발생하므로, HUD는 게임 매니저에 등록된 **내 플레이어**에만 연결",
       "체력 · 감염 · 탈출 성공/실패도 같은 방식으로 이벤트 구독"
      ]
     ],
     "데이터 에셋: 등급별 테두리 색, 안내 문구",
     "패널 표시 · 숨김 연출은 Feel(MMF) 피드백으로 처리"
    ],
    "result": [
     "[R1] UI 갱신은 대상 · 상태가 바뀔 때만 (매 프레임 하는 일은 **레이캐스트 1회 + 값 비교 1회**)",
     "[R2] 상점 상품 · 문 · 탈출 버튼 **3종**이 인터페이스 구현만으로 HUD 안내 · E키 상호작용에 연결",
     "[R3] 플레이어 코드의 UI 참조 **0개** (연결은 HUD 쪽에서만)"
    ],
    "code": [
     {
      "title": "시선 대상 탐지",
      "file": "PlayerInteractor.cs",
      "lines": [
       [
        56,
        106
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Player/PlayerInteractor.cs#L56-L106"
      ],
      "code": "private void LateUpdate()\n{\n    IInteractable newTarget = null;\n    IInteractObject newObject = null;\n\n    if (stateMachine.IsAlive)\n        FindTarget(out newTarget, out newObject);\n\n    SetTarget(newTarget);\n    SetObject(newObject);\n}\n\n/// <summary>\n/// ViewPivot 정면 레이 맞은 대상 IInteractable 반환 / 없으면 null\n/// </summary>\nprivate void FindTarget(out IInteractable target, out IInteractObject obj)\n{\n    target = null;\n    obj = null;\n\n    Ray ray = new Ray(viewPivot.position, viewPivot.forward);\n\n    if (!Physics.Raycast(ray, out RaycastHit hit, interactDistance, interactMask, QueryTriggerInteraction.Ignore))\n        return;\n\n    target = hit.collider.GetComponentInParent<IInteractable>();\n    if (target == null)\n        obj = hit.collider.GetComponentInParent<IInteractObject>();\n}\n\n/// <summary>\n/// 현재 보는 아이템 변경\n/// </summary>\nprivate void SetTarget(IInteractable newTarget)\n{\n    if (newTarget == CurrentTarget)\n        return;\n\n    CurrentTarget = newTarget;\n    targetChanged?.Invoke(CurrentTarget);\n}\n\n\nprivate void SetObject(IInteractObject newObj)\n{\n    if (newObj == CurrentObject)\n        return;\n\n    CurrentObject = newObj;\n    objectChanged?.Invoke(CurrentObject);\n}"
     },
     {
      "title": "입력 분기",
      "file": "PlayerGrabber.cs",
      "lines": [
       [
        70,
        87
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Player/PlayerGrabber.cs#L70-L87"
      ],
      "code": "private void Update()\n{\n    if (!isLocal)\n        return;\n\n    if (Input.GetKeyDown(KeyCode.E))\n    {\n        if (heldItem != null)\n            TryDrop();\n        else if (interactor.CurrentTarget != null)\n            TryGrab();\n        else if (interactor.CurrentObject != null && interactor.CurrentObject.CanInteract)\n            interactor.CurrentObject.Interact();\n    }\n\n    if (Input.GetMouseButtonDown(0) && Cursor.lockState == CursorLockMode.Locked)\n        TryShoot();\n}"
     },
     {
      "title": "HUD 초기 연결",
      "file": "HUDController.cs",
      "lines": [
       [
        30,
        83
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/UI/HUDController.cs#L30-L83"
      ],
      "code": "public void InitialSetting()\n{\n    gm = GameManager.Instance;\n\n    if (gm == null)\n    {\n        Debug.LogError(\"[HUDController] GameManager 없음\", this);\n        return;\n    }\n\n    int myActorNum = PhotonNetwork.LocalPlayer.ActorNumber;\n\n    if (!gm.playerDataDict.TryGetValue(myActorNum, out observer) || observer == null)\n    {\n        Debug.LogError($\"[HUDController] 내 플레이어 데이터가 등록되지 않음 (ActorNr {myActorNum})\", this);\n        return;\n    }\n\n    observer.OnPlayerHpChanged += ChangeHpBar;\n    observer.OnPlayerInfected += ShowInfectedFb;\n\n    GameObject player = observer.gameObject;\n\n    PlayerGrabber grabber = player.GetComponent<PlayerGrabber>();\n    PlayerInteractor interactor = player.GetComponent<PlayerInteractor>();\n\n    if (grabber == null)\n        Debug.LogError($\"[HUDController] {player.name}의 PlayerGrabber 없음\", this);\n    if (interactor == null)\n        Debug.LogError($\"[HUDController] {player.name}의 PlayerInteractor 없음\", this);\n\n    // 들고있는 아이템 HUD\n    if (heldItemView == null)\n        Debug.LogError(\"[HUDController] heldItemView 미연결\", this);\n    else if (grabber != null)\n        heldItemView.InitialSetting(grabber);\n\n    // 상호작용HUD\n    if (interactInfoView == null)\n        Debug.LogError(\"[HUDController] interactInfoView 미연결\", this);\n    else if (grabber != null && interactor != null)\n        interactInfoView.InitialSetting(interactor, grabber);\n\n    // 키 프롬프트 HUD\n    if (promptView == null)\n        Debug.LogError(\"[HUDController] promptView 미연결\", this);\n    else if (grabber != null && interactor != null)\n        promptView.InitialSetting(interactor, grabber);\n\n    gm.OnFailed += ShowFailedUI;\n    gm.OnEscaped += ShowEscapedUI;\n\n}"
     }
    ],
    "limit": [
     "‘잡을 수 있음’ 상태는 아이템이 이벤트로 알리지 않아 키 안내 화면이 매 프레임 비교함 → 아이템 상태가 바뀔 때 이벤트를 보내면 이 비교도 없앨 수 있음"
    ],
    "imgs": [
     {
      "src": "img/infectstella/hud-interact.webp",
      "cap": "바라보는 대상에 따라 이름 · 가격 · 키 안내가 바뀜",
      "w": 800,
      "h": 500
     }
    ]
   }
  ],
  "troubles": [
   {
    "title": "던진 아이템이 클라이언트마다 다른 위치 · 시간에 착지",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%A9%80%ED%8B%B0%ED%94%8C%EB%A0%88%EC%9D%B4%EC%97%90%EC%84%9C-%EB%8D%98%EC%A7%84-%EC%95%84%EC%9D%B4%ED%85%9C%EC%9D%98-%EC%B0%A9%EC%A7%80-%EC%9C%84%EC%B9%98%EA%B0%80-%ED%81%B4%EB%9D%BC%EC%9D%B4%EC%96%B8%ED%8A%B8%EB%A7%88%EB%8B%A4-%EB%8B%A4%EB%A5%B8-%EC%9D%B4%EC%8A%88-Photon-PUN2",
    "s": [
     "Actor 1이 긴 큐브를 던지면 화면마다 **비행 시간이 약 1초, 정지 위치가 약 0.8m** 차이 남",
     "다른 화면이 먼저 도착하는 경우도 있어 **단순 네트워크 지연은 아님**",
     "테스트 환경: PC 1대, Unity Multiplayer Play Mode로 클라이언트 3개 실행 (Photon PUN2)"
    ],
    "h": [
     "가설 1) 시작 위치 차이: 당시 잡기가 동기화되지 않아, 다른 화면의 아이템은 놓여 있던 자리에서 출발했을 수 있음",
     "가설 2) 시작 회전 차이: 시작 조건이 위치 + 힘뿐이라 회전이 화면마다 다를 수 있음. 모서리가 있는 모양은 출발 자세에 따라 튕기는 방향이 달라짐"
    ],
    "v": [
     "가설 1: 받은 시작 위치로 아이템을 옮긴 뒤 물리를 켬 → 시작 위치는 모든 화면에서 (-0.57, 3.28, 8.22)로 같아졌지만 **착지 결과는 여전히 다름**",
     [
      "가설 2: 출발 시 시작 회전, 정지 시 비행 시간 · 위치 · 회전을 로그로 남기고, 모양만 다른 구와 큐브를 같은 조건으로 던져 비교",
      [
       "구: 시작 회전이 달라도 비행 시간 · 정지 위치가 거의 같음 → 어느 방향이든 모양이 같아 궤적에 영향 없음",
       "큐브: 시작 회전이 다르자 비행 시간이 **약 1초** 차이 남 → 모서리가 닿는 각도가 달라 튕김이 달라짐",
       {
        "table": {
         "head": [
          "큐브",
          "Actor 1 (던진 사람)",
          "Actor 2"
         ],
         "rows": [
          [
           "시작 회전",
           "(0, 49.5, 0)",
           "(0, 90, 90)"
          ],
          [
           "비행 시간",
           "1.78초",
           "2.74초"
          ],
          [
           "정지 위치",
           "(1.194, 0.150, 9.603)",
           "(0.427, 0.150, 9.821)"
          ]
         ]
        }
       }
      ]
     ],
     "원인: 시작 조건에 **회전이 빠져** 있었음 → 다른 화면의 아이템은 손에 들린 적이 없어 바닥에 놓였던 자세 그대로 출발"
    ],
    "f": [
     "던지기 신호(RPC)로 시작 위치 · **회전** · 힘 3개 값을 전송",
     "받는 쪽은 시작 자세를 먼저 맞추고 → 던져짐 상태로 전환(물리 켜짐) → 발사 순서로 실행",
     [
      "결과: 비행 시간 · 정지 위치 · 정지 회전이 **모든 화면에서 같아짐** (비행 중 추가 전송 없이 RPC 1회)",
      [
       {
        "table": {
         "head": [
          "큐브 (수정 후)",
          "Actor 1 (던진 사람)",
          "Actor 2"
         ],
         "rows": [
          [
           "시작 회전",
           "(0, 39.3, 0)",
           "(0, 39.3, 0)"
          ],
          [
           "비행 시간",
           "1.69초",
           "1.68초"
          ],
          [
           "정지 위치",
           "(2.680, 0.150, 8.088)",
           "(2.680, 0.150, 8.088)"
          ],
          [
           "정지 회전",
           "(0, 38.9, 0)",
           "(0, 38.9, 0)"
          ]
         ]
        }
       }
      ]
     ]
    ],
    "s_imgs": [
     {
      "src": "img/infectstella/throw-before.webp",
      "cap": "해결 전: 다른 화면이 먼저 도착한 것을 발견함",
      "w": 1600,
      "h": 310
     }
    ],
    "limit": [
     "Unity의 3D 물리 엔진(PhysX)은 서로 다른 PC 사이에서 같은 결과를 보장하지 않음. 이번 결과는 **PC 1대**에서 확인한 것으로, 계산 환경이 같아 결과가 일치하기 쉬운 조건이었음",
     "그래서 이후 판정 화면이 정지를 감지하면 최종 위치 · 회전을 한 번 더 보내는 정지 보정을 추가 → 현재는 시작과 끝만 맞추는 구조",
     "개선 방향: 판정 화면에서 충돌이 일어날 때마다 그 시점의 위치 · 회전 · 속도를 보내 중간에도 맞추기 (충돌은 화면마다 다르게 일어날 수 있어 판정 화면 한 곳에서만 전송)"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "커밋 056e768",
      "lines": [],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/commit/056e7685c61fa23682e7153d3c7cd90b71808859"
      ],
      "note": "커밋 변경 내역으로 연결",
      "code": "// 수정 전: 시작 조건 = 위치 + 힘 (회전 없음)\nprivate void ExecuteShoot(Vector3 startPos, Vector3 force, int shooterActorNumber)\n{\n    this.shooterActorNumber = shooterActorNumber;\n    transform.position = startPos;\n\n    // Thrown으로 상태 바꿔야 물리 켜짐. 순서 : 상태전환 -> Launch\n    ChangeState(State.Thrown);\n    physics.Launch(force);\n}\n\n// 수정 후: 시작 회전도 RPC로 전송\npublic void SendShoot(Vector3 startPos, Quaternion startRot, Vector3 force)\n{\n    photonView.RPC(nameof(RpcShoot), RpcTarget.All, startPos, startRot, force);\n}\n\n// RPC 수신 시에만 실행\nprivate void ExecuteShoot(Vector3 startPos, Quaternion startRot, Vector3 force, int shooterActorNumber)\n{\n    this.shooterActorNumber = shooterActorNumber;\n\n    // 던진 사람 컴퓨터에서는 이미 같은 값. 다른 컴퓨터는 받은 시작 위치·회전으로 맞춤\n    transform.position = startPos;\n    transform.rotation = startRot;\n\n    ChangeState(State.Thrown);\n    physics.Launch(force);\n}"
     }
    ],
    "f_imgs": [
     {
      "src": "img/infectstella/throw-after-log.webp",
      "cap": "해결 후: 클라이언트 3개의 정지 로그가 모두 같은 위치 · 회전",
      "w": 962,
      "h": 886
     }
    ]
   },
   {
    "title": "아이콘 캡처 툴 실행 시 에디터 크래시 (PreviewRenderUtility)",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EC%97%90%EB%94%94%ED%84%B0-%EC%82%AC%EC%9A%A9-%EC%A4%91-%ED%81%AC%EB%9E%98%EC%8B%9C",
    "s": [
     "열린 씬에 영향을 주지 않으려고, Unity가 인스펙터 미리보기에 쓰는 도구(PreviewRenderUtility)로 아이콘 캡처 툴을 구현",
     "메뉴 실행 시 예외가 난 뒤 **Unity 에디터 자체가 크래시**되며 종료",
     "환경: Unity 6000.3.6f1, URP 17.3",
     [
      "크래시 로그 핵심",
      [
       "① NullReferenceException at PreviewRenderUtility.Render ← ItemIconCapturer.cs:69 (preview.Render() 줄)",
       "② GetManagerFromContext: pointer to object of manager 'RenderSettings' is NULL ← SceneView.DoOnGUI → Crash"
      ]
     ]
    ],
    "h": [
     "가설 1) 내 코드에서 넘긴 프리팹 복사본이나 카메라가 null",
     "가설 2) 예외 자체보다, 예외 뒤에 **에디터가 공유하는 상태**가 망가진 것이 크래시 원인",
     "가설 3) 미리보기 도구를 정해진 순서대로 쓰지 않음"
    ],
    "v": [
     "가설 1: 직전 단계(범위 계산 · 카메라 설정)는 정상 통과하고 예외 위치는 미리보기 도구의 그리기 함수 내부 → 내가 넘긴 값이 아니라 **API 내부 상태가 준비되지 않은 것**",
     "가설 2: ②의 크래시 지점은 내 코드가 아닌 Scene 뷰 그리기 → 내 함수는 끝났는데 에디터 전체가 공유하는 렌더 설정이 NULL을 가리키는 상태로 남아 있음",
     "가설 3: 이 도구는 시작(BeginPreview) → 그리기(Render) → 끝(EndPreview) 짝으로 쓰는데, **시작 · 끝을 건너뛰고** 출력 텍스처만 직접 지정해 그리기만 호출했음",
     [
      "원인 (로그와 API 동작으로 추론)",
      [
       "1. 사용 순서를 지키지 않아 그리기 함수 내부에서 NullReferenceException 발생",
       "2. 그리기 함수는 그리는 동안 에디터의 조명 · 렌더 설정을 미리보기 씬 쪽으로 잠시 바꿨다가 되돌리는데, 중간에 예외가 나 **되돌리는 처리가 실행되지 않음**",
       "3. finally에서 도구 정리(Cleanup)가 미리보기 씬을 지움 → 렌더 설정이 이미 사라진 씬을 가리킴",
       "4. 다음 프레임에 Scene 뷰가 렌더 설정(안개)을 읽다가 NULL을 만나 크래시",
       "try/finally로 내가 만든 리소스는 정리했지만, API가 내부에서 바꿔 둔 전역 상태까지는 되돌릴 수 없었음"
      ]
     ]
    ],
    "f": [
     [
      "내부에서 전역 상태를 바꾸는 미리보기 도구 대신 **미리보기 씬과 카메라를 직접 만들어** 그 씬만 그리도록 변경",
      [
       "에디터가 제공하는 빈 미리보기 씬(EditorSceneManager.NewPreviewScene)을 만들어 열린 씬과 분리",
       "카메라를 그 씬에 넣고 그 씬만 그리도록 지정한 뒤 한 번만 그림 → **에디터 렌더 설정을 바꾸지 않음**",
       "미리보기 씬에는 기본 조명이 없어 방향광을 직접 추가",
       "finally에서 미리보기 씬을 닫으면 복사본 · 카메라 · 조명이 함께 정리됨"
      ]
     ],
     "결과: 크래시 없이 아이템 8종 아이콘을 일괄 생성해 아이템 데이터에 자동 연결, 같은 각도 · 크기 · 조명으로 HUD 톤 통일"
    ],
    "s_imgs": [
     {
      "src": "img/infectstella/crash.webp",
      "cap": "크래시 발생 화면",
      "w": 353,
      "h": 132
     }
    ],
    "f_imgs": [
     {
      "src": "img/infectstella/icons-grid.webp",
      "cap": "해결 후: 아이템 8종 아이콘 일괄 생성 결과",
      "w": 860,
      "h": 496
     }
    ],
    "limit": [
     "원본 크래시 로그 파일을 보관하지 못했고 수정 전 코드로 재현하지 않아, 원인 2~3번은 **남은 로그 두 줄과 API 동작 방식으로 추론**한 것",
     "확실히 하려면 재현 후 시작 · 끝 함수(BeginStaticPreview / EndStaticPreview)를 붙이면 해결되는지, Scene 뷰를 닫아도 크래시가 나는지 확인 필요",
     "에디터 로그(Editor.log)는 에디터를 다시 켤 때마다 덮어써지므로, 크래시 직후 바로 따로 저장해야 함"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "ItemIconCapturer.cs",
      "lines": [
       [
        60,
        120
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Editor/ItemIconCapturer.cs#L60-L120"
      ],
      "note": "수정 전 코드는 커밋 기록에 없어 수정 후 코드로 연결",
      "code": "// 수정 전: PreviewRenderUtility (Begin/End 없이 Render만 호출)\nPreviewRenderUtility preview = new PreviewRenderUtility();\ntry\n{\n    GameObject instance = preview.InstantiatePrefabInScene(prefab);\n    ...\n    SetupCamera(preview.camera, bounds);\n\n    renderTexture = new RenderTexture(ICON_SIZE, ICON_SIZE, 24, RenderTextureFormat.ARGB32);\n    preview.camera.targetTexture = renderTexture;\n\n    preview.Render();   // ← 여기서 NullReferenceException\n    ...\n}\nfinally\n{\n    preview.camera.targetTexture = null;\n    preview.Cleanup();  // 되돌리지 못한 렌더 설정이 사라진 씬을 가리키게 됨\n    ...\n}\n\n// 수정 후: 미리보기 씬 + 직접 만든 카메라\nScene previewScene = EditorSceneManager.NewPreviewScene();\ntry\n{\n    GameObject instance = (GameObject)PrefabUtility.InstantiatePrefab(prefab, previewScene);\n    ...\n    // 카메라: 미리보기 씬에 두고, 그 씬만 그리도록 지정\n    GameObject cameraObject = new GameObject(\"IconCamera\");\n    SceneManager.MoveGameObjectToScene(cameraObject, previewScene);\n    Camera camera = cameraObject.AddComponent<Camera>();\n    camera.enabled = false;          // 자동으로 그리지 않고, 아래에서 한 번만\n    camera.scene = previewScene;\n    SetupCamera(camera, bounds);\n\n    // 조명: 미리보기 씬에는 기본 조명이 없음\n    GameObject lightObject = new GameObject(\"IconLight\");\n    SceneManager.MoveGameObjectToScene(lightObject, previewScene);\n    Light light = lightObject.AddComponent<Light>();\n    light.type = LightType.Directional;\n    lightObject.transform.rotation = Quaternion.Euler(50f, -30f, 0f);\n\n    renderTexture = new RenderTexture(ICON_SIZE, ICON_SIZE, 24, RenderTextureFormat.ARGB32);\n    camera.targetTexture = renderTexture;\n    camera.Render();\n    ...\n}\nfinally\n{\n    // 씬을 닫으면 복사본·카메라·조명이 함께 사라짐\n    EditorSceneManager.ClosePreviewScene(previewScene);\n    ...\n}"
     }
    ]
   },
   {
    "title": "내려놓는 순간 아이템이 머리 위에서 출발 (Rigidbody 보간)",
    "link": "https://velog.io/@jinnnyjin/UnityC-Rigidbody-%EB%B3%B4%EA%B0%84%EC%9D%B4-Transform-%EC%9D%B4%EB%8F%99%EC%9D%84-%EB%8D%AE%EC%96%B4%EC%93%B0%EB%8A%94-%EC%9D%B4%EC%8A%88",
    "s": [
     "아이템을 내려놓거나 던지면 시선 앞이 아니라 **머리 위(들고 있던 위치)**에서 떨어지거나 날아감",
     "시작 위치는 RPC로 받은 값으로 옮기는데(트러블 슈팅 1의 해결 방법), 옮긴 결과가 화면에 남지 않음",
     "재현 환경: 아이템 기본 프리팹의 보간을 다시 켜고(Interpolate) 같은 조작을 반복, 순간이동 직후 5프레임의 위치를 로그로 기록"
    ],
    "h": [
     "가설 1) 시작 위치 계산이 잘못돼 처음부터 머리 위 좌표를 보냄",
     "가설 2) 시작 위치로는 옮겨지지만, 그 뒤 **다른 무언가가 위치를 다시 덮어씀**",
     "가설 3) 덮어쓰는 주체는 Rigidbody 보간(Interpolate)"
    ],
    "v": [
     "가설 1: 받은 목표 좌표는 시선 앞(높이 0.597)이고, 순간이동한 프레임에는 목표와의 거리 **0.000m** → 계산은 정상, 기각",
     "가설 2: 바로 다음 프레임에 머리 위까지 0.002m로 **되돌아가고**, 이후 그 자리에서 떨어짐(높이 0.963 → 0.932) → 물리도 머리 위에서 출발한 것으로 확인",
     "가설 3: 보간만 끄고(None) 같은 조작 → 5프레임 모두 목표 쪽에 있고, 시선 앞에서 앞으로 날아감(목표에서 0.33 → 1.09m)",
     "원인: 보간이 켜진 Rigidbody는 매 프레임 **물리 위치 기준으로 화면 위치를 다시 씀** → Transform만 옮긴 값이 물리에 반영되기 전에 덮여, 물리는 들고 있던 위치에서 출발"
    ],
    "f": [
     "아이템 기본 프리팹(Item_Base)의 Rigidbody **보간을 끔** → Variant 8종에 한 번에 적용",
     "결과: 내려놓기 · 던지기 모두 받은 시작 위치(시선 앞)에서 출발"
    ],
    "s_imgs": [
     {
      "src": "img/infectstella/interp-before.webp",
      "cap": "해결 전 (보간 켬): 시선 앞으로 옮겨진 뒤 머리 위로 되돌아가 거기서 떨어짐",
      "w": 760,
      "h": 349
     }
    ],
    "f_imgs": [
     {
      "src": "img/infectstella/interp-after.webp",
      "cap": "해결 후 (보간 끔): 시선 앞에서 출발",
      "w": 760,
      "h": 349
     },
     {
      "src": "img/infectstella/interp-log.webp",
      "cap": "순간이동 직후 5프레임 위치 로그: 보간 켬(위) / 보간 끔(아래)",
      "w": 932,
      "h": 700
     }
    ],
    "limit": [
     "보간을 끄면 물리 갱신(초당 50회)보다 화면 갱신이 빠른 환경에서 **날아가는 아이템이 끊겨 보일 수 있음**",
     "개선 방향: 보간은 켜 두고, 순간이동할 때 Transform과 Rigidbody 위치를 함께 지정하는 함수 하나로 모으면 부드러운 움직임과 정확한 출발 위치를 둘 다 얻을 수 있음"
    ],
    "code": [
     {
      "title": "수정 내용",
      "file": "Item_Base.prefab · 커밋 453cc0c",
      "lines": [],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/commit/453cc0c6d5e9b2d6643dd48b06e78232da528dc7"
      ],
      "note": "프리팹 설정 변경이라 커밋 변경 내역으로 연결",
      "code": "// Item_Base.prefab (Rigidbody)\n-  m_Interpolate: 1   // Interpolate\n+  m_Interpolate: 0   // None\n\n// 순간이동 지점: RPC 수신 시 받은 시작 위치로 옮긴 뒤 물리를 켬\nprivate void ExecuteDrop(Vector3 startPos, Quaternion startRot, bool isLocalReleaser)\n{\n    this.isLocalReleaser = isLocalReleaser;\n    transform.SetPositionAndRotation(startPos, startRot);  // 보간이 켜져 있으면 다음 프레임에 덮임\n    ChangeState(State.Dropped);\n}"
     }
    ]
   }
  ],
  "retro": null,
  "links": [
   [
    "GitHub",
    "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject"
   ],
   [
    "YouTube 플레이 영상",
    "https://www.youtube.com/watch?v=ye1JCvihxwI"
   ]
  ],
  "video": "ye1JCvihxwI",
  "role": "팀장 · 아이템 시스템 & 네트워크 동기화",
  "pdf": "pdf/infectstella.pdf",
  "kind": "Unity",
  "tags": [
   "C#",
   "Photon PUN2",
   "Editor Scripting"
  ],
  "cardMeta": "팀 3인 · 팀장 · 2026.10 (2주)",
  "cardRole": "아이템 시스템 & 네트워크 동기화",
  "cardScope": [
   "아이템 네트워크 동기화: 물리 동기화 · 생성/제거 처리",
   "아이템 구조: 컴포넌트 분리 · 상태 FSM · 데이터 SO",
   "아이템 제작 에디터 툴: 콜라이더 자동 생성 · 아이콘 캡처"
  ],
  "thumb": "img/infectstella/card.webp"
 }
};

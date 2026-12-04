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
   "멀티 세션 진행 동기화(시작 · 시간 · 결과 · 마왕성 투표/단계)",
   "네트워크 오브젝트 풀링",
   "게임 시간/타이머",
   "싱글 세이브/로드",
   "네트워크 흐름(로그인 · 로비 · 대기실 · 채팅)",
   "랭킹",
   "아웃게임/인게임 UI"
  ],
  "designs": [
   {
    "what": "멀티 세션 진행 동기화 (시작 · 게임 시간 · 결과 · 마왕성 투표/단계)",
    "desc": [
     "멀티 세션의 시작 · 게임 시간 · 결과 · 마왕성 투표/단계를 모든 플레이어 화면에서 같게 맞추는 동기화"
    ],
    "req": [
     "모든 플레이어가 씬 로드를 마친 뒤 같은 시점에 세션이 시작됨",
     "낮/밤 · 일차 · 남은 시간이 모든 화면에서 같게 보임",
     "방장이 판정한 결과(클리어 / 패배 · 플레이 시간 · 일차)가 모든 화면의 결과창에 같게 표시됨",
     "지역 보스를 전부 잡으면 마왕성 이동 투표 → 전원 동의 시 텔레포트 → 전원 집결 시 문이 닫히고 마왕전 시작 → 전원 귀환 시 다시 대기"
    ],
    "choice": [
     [
      "진행 · 판정 권한은 한 곳(방장)",
      [
       "시계 진행 · 낮밤 전환 · 예약 실행 · 승패 판정 · 투표 집계는 방장(GameAuthority)에서만",
       "클라이언트는 받은 값으로 따라가기만 하고 스스로 단계를 바꾸지 않음",
       "모든 수신 RPC에서 보낸 사람이 방장인지 확인 → 방장이 보낸 값만 반영"
      ]
     ]
    ],
    "impl": [
     [
      "세션 시작: 전원 로드 대기",
      [
       "각자 로드가 끝나면 PlayerProps.LOADED 표시 → 방장은 전원 로드 또는 30초까지 대기 → StartClock → RpcStart",
       "입력은 Preparing 동안 막고 Playing 진입에서만 켬"
      ]
     ],
     [
      "게임 시간: 방장 진행 + 클라이언트 예측 + 주기 보정",
      [
       "방장은 시간 진행 · 낮밤 전환 · 예약 실행, 클라이언트는 화면용으로만 시간을 흘리고 전환은 방장 메시지로만 반영",
       "상태 5개 값을 시작 · 정지 · 전환 시점 + 2초마다 전송, 수신 시 PhotonNetwork.Time - info.SentServerTime만큼 지연 보정",
       "같은 값이 다시 와도 ReactiveProperty는 알리지 않음 → 주기 보정으로 구독자가 중복 실행되지 않음"
      ]
     ],
     "결과 동기화: 방장이 기록 → 시계 정지 → Ended → RpcApplyEnded, 클라이언트는 받은 값으로 Ended 전환 (결과창은 기존 구독 그대로)",
     "늦게 로드된 클라이언트: 방장에게 현재 단계 · 시간을 요청 → 방장은 그 한 사람에게만 응답",
     [
      "마왕성 단계 (CastleTeleportManager): Ready → Voting → InCastle → Fighting",
      [
       "단계는 Room CustomProperties에 저장 → 늦게 들어온 사람도 같은 단계를 봄, 방장이 바뀌어도 값이 남음",
       "투표 마감은 PhotonNetwork.ServerTimestamp 기준 → 클라이언트마다 로컬 시계가 달라도 같은 마감 시각",
       "투표 종료 사유를 구분: 전원 동의 / 반대 / 시간 초과 / 인원 변화 / 동의한 사람 사망 → 종료 후 재투표 대기 3초",
       "마왕성 안 · 집결 구역 안 여부는 각자 PlayerProps(IN_CASTLE, IN_GATHER)로 보고 → 방장이 속성 변경 콜백에서 \"전원 집결\" · \"전원 귀환\" 판정",
       "방장 이전 처리: 새 방장이 진행 중 투표를 닫고 집결 · 귀환을 다시 판정 → 방장이 나가도 단계가 멈추지 않음",
       "알림은 문장 대신 종류 번호만 보내고 각자 자기 언어로 표시"
      ]
     ]
    ],
    "result": [
     "시간 동기화 트래픽: 매 프레임 전송 없이 전환 시점 + 2초마다 값 5개",
     "시작 · 결과 · 투표 통과는 방장 판정 1회로 확정 → 클라이언트마다 다른 결과가 나오지 않음",
     "결과창 · HUD 코드는 수정 없이 멀티 지원 (기존 구독 구조 재사용)"
    ],
    "limit": [
     "방장이 나가면 방장 쪽 타이머 예약(Schedule)은 새 방장에게 넘어가지 않음 (마왕성 단계는 Room Properties라 유지됨)",
     "30초 안에 로드하지 못한 플레이어는 제외하고 시작"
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
      "code": "private async UniTaskVoid RunStartSequence()\n{\n    if (InputManager.Instance != null)\n        InputManager.Instance.SetInputEnabled(false);\n\n    var token = this.GetCancellationTokenOnDestroy();\n    await UniTask.NextFrame(token);\n\n    if (IsEnded) return;\n    ...\n    MarkLoaded();   // PlayerProps.LOADED = true\n\n    if (GameAuthority.HasAuthority)\n    {\n        float deadline = Time.realtimeSinceStartup + loadTimeout;\n        await UniTask.WaitUntil(() => AllLoaded() || Time.realtimeSinceStartup >= deadline, cancellationToken: token);\n\n        if (TimeManager.Instance != null)\n            TimeManager.Instance.StartClock();\n\n        EnterPlaying();\n\n        if (CanSend())\n            view.RPC(nameof(RpcStart), RpcTarget.Others);\n    }\n    else\n        view.RPC(nameof(RpcRequestPhase), RpcTarget.MasterClient);\n}"
     },
     {
      "title": "시간 상태 수신 · 전송 지연 보정",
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
      "title": "투표 시작 · 서버 시각 마감",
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
    ]
   },
   {
    "what": "네트워크 오브젝트 풀링 (Photon PrefabPool 교체)",
    "desc": [
     "PhotonNetwork.Instantiate / Destroy로 만드는 네트워크 오브젝트(밤 웨이브 몬스터)를 모든 클라이언트가 각자의 오브젝트 풀에서 재사용"
    ],
    "req": [
     "밤 웨이브처럼 몬스터가 한꺼번에 생겨도 매번 생성 · 파괴하지 않고 재사용해야 함",
     "방 밖(에디터에서 인게임 씬 단독 실행)에서는 같은 호출이 로컬 풀로 동작",
     "몬스터를 만드는 쪽은 멀티 · 단독 실행 · 풀 사용 여부를 몰라도 되어야 함"
    ],
    "choice": [
     [
      "Photon 생성 경로 자체에 풀을 끼워 넣음",
      [
       "Photon은 기본 DefaultPool로 매번 Instantiate / Destroy → IPunPrefabPool을 직접 구현한 PhotonPoolAdapter로 교체",
       "[RuntimeInitializeOnLoadMethod(BeforeSceneLoad)]로 첫 씬 로드 전에 자동 설치 → 씬 배치나 호출 순서에 의존하지 않음",
       "Photon이 생성 · 파괴할 때 모든 클라이언트에서 각각 어댑터가 호출됨 → 클라이언트마다 자기 PoolManager에서 꺼내고 반납"
      ]
     ]
    ],
    "impl": [
     [
      "이름 → 프리팹 등록부",
      [
       "Photon은 프리팹을 이름으로 찾음 → Register(풀 미사용: 플레이어 · 포션) / RegisterPooled(풀 사용: 몬스터)",
       "등록이 없으면 Resources에서 찾아 캐시 → 기존 Resources 방식도 그대로 동작"
      ]
     ],
     [
      "꺼진 상태로 넘기기: Photon은 ViewID를 넣은 뒤 오브젝트를 켜므로 어댑터는 꺼진 채로 반환해야 함",
      [
       "풀 대상: PoolManager.Rent로 켜지 않고 꺼냄",
       "풀 미대상: 원본 프리팹을 잠깐 끄고 복제 → 복제본이 꺼진 채로 생성, 에디터에서는 프리팹이 수정된 상태로 남지 않게 dirty 플래그 복구",
       "켜진 뒤 OnPhotonInstantiate에서 풀 알림(OnGetFromPool) → ViewID가 있는 상태에서 초기화"
      ]
     ],
     [
      "창구 하나 (NetPool)",
      [
       "Prepare(모든 클라이언트): 풀 등록 + 미리 생성 → 방장의 생성 주문이 와도 끊김 없음",
       "Spawn: 방 안이면 방장만 InstantiateRoomObject, 방 밖이면 로컬 풀",
       "Despawn: Photon으로 만든 오브젝트는 방장만 PhotonNetwork.Destroy → 모든 클라이언트에서 반납"
      ]
     ]
    ],
    "result": [
     "몬스터 생성 코드는 NetPool.Spawn 한 줄 → 멀티 · 단독 실행 · 풀 사용 여부를 호출하는 쪽이 몰라도 됨",
     "밤마다 몬스터가 몰려 나와도 생성 · 파괴 대신 재사용"
    ],
    "limit": [
     "오브젝트 상태(체력 · 타겟 · 사망)는 동기화하지 않음 → 각 스크립트에서 방장 기준 동기화 필요",
     "프리팹 이름이 겹치면 안 됨, 부모 지정 불가(씬 루트에 생성)",
     "풀 경로에서는 초기화 순서가 달라짐 → 트러블 슈팅 3"
    ],
    "code": [
     {
      "title": "자동 설치 · 생성",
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
     }
    ]
   },
   {
    "what": "게임 시간 기반 타이머 스케줄러 (MinHeap · 취소 토큰 · 풀 반납 토큰)",
    "desc": [
     "\"게임 시간 N초 뒤 실행\"을 예약하는 팀 공용 기능",
     "사용처: 밤 웨이브 순차 스폰, 포션 수명 종료 후 풀 반납, 포션 반복 공격 (팀원 코드에서도 사용)"
    ],
    "req": [
     "게임 시계가 멈추면 예약도 멈추고, 불러오기 후에도 저장한 예약 시각과 맞아야 함",
     "풀 오브젝트는 반납되면 그 사용분의 예약이 같이 취소돼야 함"
    ],
    "choice": [
     [
      "Time.time 대신 게임 시간 기준",
      [
       "Time.time은 시계가 멈춘 동안에도 흘러서, 다시 돌면 밀린 예약이 한꺼번에 실행됨",
       "불러오기 후 Time.time은 0부터 다시 시작해 저장한 예약 시각과 맞지 않음"
      ]
     ]
    ],
    "impl": [
     [
      "MinHeap 직접 구현",
      [
       "우선순위 = DueTime + Seq(예약 순번) → 같은 시각 예약도 먼저 예약한 순서대로 실행",
       "매 Tick에는 맨 앞만 확인(O(1)), 실행할 것만 꺼냄(O(log n))",
       "콜백 안에서 새로 예약된 작업은 다음 Tick에 실행(seqLimit) → delay 0 재예약 무한 루프 방지"
      ]
     ],
     "취소: IDisposable(AddTo · CompositeDisposable 일괄 취소) + CancellationToken 연결(힙에서 꺼낼 때 등록 해제)",
     [
      "풀 오브젝트 반납 토큰",
      [
       "문제: AddTo(this) · destroyCancellationToken은 파괴될 때만 취소 → 풀 오브젝트는 반납돼도 파괴되지 않아, 옛 예약이 재사용 중인 오브젝트를 반납함",
       "꺼낼 때마다 새 CancellationTokenSource, 반납 · 파괴 시 Cancel → \"이번 사용분\"이 끝나면 예약 · UniTask가 같이 끊김",
       "보관 중에는 이미 취소된 토큰 반환"
      ]
     ]
    ],
    "result": [
     "예약 · 취소를 한 곳에서 관리 → 각 시스템이 코루틴 · Update 타이머를 따로 만들지 않음",
     "시계 정지 = 예약 정지, 반납 = 예약 취소"
    ],
    "code": [
     {
      "title": "예약 실행",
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
     }
    ]
   },
   {
    "what": "싱글 세이브/로드 (슬롯 · 원자적 저장 · 체크포인트)",
    "desc": [
     "싱글 플레이 세이브 슬롯 3개, 타이틀에서 슬롯 선택 → 새 게임 / 이어하기"
    ],
    "req": [
     "낮이 끝나기 직전 자동 저장(체크포인트), 설정창에서 수동 저장, 밤에는 수동 저장 불가",
     "클리어하면 슬롯 삭제, 패배하면 마지막 저장 유지",
     "저장 도중 게임이 꺼져도 기존 세이브가 깨지지 않아야 함"
    ],
    "choice": [
     [
      "복원 시점을 나눔",
      [
       {
        "table": {
         "head": [
          "시점",
          "복원 항목",
          "이유"
         ],
         "rows": [
          [
           "Awake",
           "월드 시드, 지역 보스 클리어",
           "월드오브젝트 배치 · 보스 생성 전에 값이 있어야 같은 맵 · 잡은 보스 생략"
          ],
          [
           "Playing 진입",
           "월드오브젝트, 인벤토리, 수정구슬 HP",
           "각 시스템 초기화가 끝난 뒤에 덮어써야 초기화가 저장값을 지우지 않음"
          ]
         ]
        }
       }
      ]
     ]
    ],
    "impl": [
     [
      "저장 파일 (SaveStore)",
      [
       "Newtonsoft JSON (JsonUtility는 DateTime을 저장하지 못해 교체)",
       "원자적 저장: 임시 파일에 다 쓴 뒤 File.Replace로 교체 → 쓰는 도중 튕겨도 기존 세이브는 그대로",
       "버전 필드 확인 → 형식이 다른 세이브는 불러오지 않고 무시"
      ]
     ],
     [
      "여러 시스템 상태를 한 번에 모으기 (SaveManager.Capture)",
      [
       "시간(일차 · 단계 · 경과), 월드 시드, 월드오브젝트 남은 횟수, 공유 인벤토리, 지역 보스 클리어, 수정구슬 HP",
       "월드오브젝트 · 인벤토리는 팀원 시스템의 바이너리 스냅샷을 Base64로 감싸 JSON에 저장",
       "인벤토리는 사본에서 개인 인벤을 공용 인벤으로 합친 뒤 저장 → 실제 진행 중인 인벤은 건드리지 않음"
      ]
     ],
     "체크포인트: TimeManager.RemainSec를 구독해 낮이 10초 남았을 때 자동 저장 → 패배 시 \"밤 직전 낮\"으로 돌아감",
     "멀티에서는 세이브 세션을 비워 저장 · 불러오기가 동작하지 않게 제한"
    ],
    "result": [
     "저장 중 강제 종료에도 세이브 파일이 깨지지 않음",
     "저장 항목 추가 시 Capture / Restore에 한 줄씩 추가하는 구조"
    ],
    "limit": [
     "멀티 세이브 미지원",
     "버전이 다르면 무시 → 버전별 변환(마이그레이션) 없음"
    ],
    "code": [
     {
      "title": "원자적 저장",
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
      "title": "복원 시점 분리 · 체크포인트",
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
    ]
   }
  ],
  "troubles": [
   {
    "title": "멀티 인게임 나가기 시 SetProperties not called 에러 (씬 동기화)",
    "s": [
     "멀티 세션이 끝나고 결과창에서 나가기를 누르면, 방장 화면에서 방 속성 설정이 호출되지 않았다는 에러가 발생 (Operation SetProperties ... not called because client is not connected or not ready yet, client state: Leaving)",
     "에러가 나지 않고 성공하는 경우, 방에 남은 사람까지 아웃게임 씬으로 끌려갈 수 있는 구조"
    ],
    "h": [
     "가설 1) LeaveRoom과 LoadScene 호출 순서 문제",
     "가설 2) 나가기에서 쓴 SceneManager.LoadScene(동기화 없는 로드)도 PUN 씬 동기화에 걸림"
    ],
    "v": [
     "가설 1: 순서를 바꿔도 LeaveRoom 응답은 비동기라 씬 로드 시점에는 여전히 방 안(Leaving 상태) → 순서만으로 해결 불가",
     [
      "가설 2: PUN 소스 확인",
      [
       "PhotonHandler가 SceneManager.sceneLoaded를 구독 → PhotonNetwork.NewSceneLoaded() → SetLevelInPropsIfSynced(현재 씬)",
       "SetLevelInPropsIfSynced는 AutomaticallySyncScene && IsMasterClient && CurrentRoom != null이면 현재 씬 이름을 방 속성에 기록",
       "→ LoadLevel이 아니어도 씬이 바뀌기만 하면 방장은 방 속성에 새 씬을 기록하려 함"
      ]
     ],
     "원인: 방을 나가는 중(Leaving)인데 씬 동기화가 켜져 있어, 아웃게임 씬 로드 시 PUN이 방 속성 기록을 시도 → 보낼 수 없는 상태라 에러. 기록이 성공하면 남은 사람도 그 씬으로 이동함"
    ],
    "f": [
     "멀티 나가기 시작 시 AutomaticallySyncScene = false → 혼자 떠나는 이동은 동기화 대상에서 제외",
     "다음 방 입장(OnJoinedRoom) 때 다시 켬 → 방장이 LoadLevel하면 전원 같은 씬으로 이동하는 기존 동작 유지",
     "결과: 에러 없이 나간 사람만 로비로 이동, 남은 사람은 인게임 유지"
    ],
    "limit": [
     "씬 동기화 on/off 지점이 2곳으로 나뉨 → 새로운 방 입장 경로가 생기면 다시 켜는 처리를 빠뜨릴 수 있음",
     "개선 방향: 씬 이동을 \"전원 이동 / 나만 이동\"으로 감싼 함수로 통일"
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
    ]
   },
   {
    "title": "방 입장 · 생성 실패 후 로비 요청이 모두 막힘",
    "s": [
     "가득 찬 방 / 없는 방 코드로 입장에 실패한 뒤, 방 만들기 · 입장 · 퀵매치 버튼이 전부 반응하지 않음",
     "로비 화면은 그대로인데 방 목록도 더 이상 갱신되지 않음"
    ],
    "h": [
     "가설 1) 실패 후 앱 상태(FlowState)가 Lobby가 아닌 다른 상태로 남음",
     "가설 2) 앱 상태는 Lobby인데 PUN의 실제 상태가 로비가 아님"
    ],
    "v": [
     "가설 1: 실패 콜백에서 상태를 바꾸지 않으므로 FlowState는 계속 Lobby → 기각",
     [
      "가설 2: 실패 직후 PhotonNetwork.NetworkClientState를 확인하면 JoinedLobby가 아닌 ConnectedToMasterServer",
      [
       "방 입장 · 생성을 요청하면 PUN은 로비에서 빠져 게임 서버로 이동하고, 실패하면 마스터 서버로만 돌아옴 (로비에 자동 재입장하지 않음)"
      ]
     ],
     "원인: PUN이 로비 밖(마스터 서버)에 남아 로비 요청이 나가지 못하고, 로비 밖이라 OnRoomListUpdate도 오지 않음"
    ],
    "f": [
     "최종 실패 지점(입장 실패 · 생성 실패 · 퀵매치 실패 콜백 + 요청 자체가 false인 경우)에서 RejoinLobby() 호출",
     "ConnectedToMasterServer일 때만 JoinLobby → 다른 상태에서 잘못 호출되지 않게",
     "결과: 실패 메시지 표시 후 로비로 복귀, 이후 요청 정상 동작"
    ],
    "limit": [
     "앱 상태와 PUN 상태가 따로 움직여서 생긴 문제 → 이후 로비 요청 가드에 PUN 상태 검사를 같이 넣음(RequireLobbyReady)"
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
      "code": "// 수정 전: 실패 메시지만 띄우고 마스터 서버에 남음\npublic override void OnJoinRoomFailed(short returnCode, string message)\n{\n    RaiseError(msg);\n}\n\n// 수정 후: 최종 실패 시 로비 재입장\npublic void HandleJoinRoomFailed(short returnCode, string message)\n{\n    raiseError(GetJoinFailMessage(returnCode));\n    RejoinLobby();\n}\n\n// 방 입장, 생성 요청 시 PUN이 로비에서 빠지고 실패하면 마스터 서버에만 남음 → 로비 재입장 필요\nprivate void RejoinLobby()\n{\n    if (PhotonNetwork.NetworkClientState == ClientState.ConnectedToMasterServer)\n        PhotonNetwork.JoinLobby();\n}"
     }
    ]
   },
   {
    "title": "풀에서 생성된 늑대가 'Follow' 상태를 찾지 못함 (풀 경로의 초기화 순서)",
    "s": [
     "밤 웨이브 몬스터를 NetPool(Photon + 풀)로 생성하도록 바꾼 뒤, 늑대가 'Follow' 상태를 찾지 못하는 오류 발생",
     "몬스터 코드(팀원 담당)는 그대로인데 생성 경로만 바뀐 뒤 생김"
    ],
    "h": [
     "가설 1) 늑대 프리팹의 상태 설정 누락",
     "가설 2) 풀 경로에서 초기화 함수 호출 순서가 달라짐"
    ],
    "v": [
     "가설 1: 일반 Instantiate로 만들면 정상 동작 → 프리팹 설정 문제 아님",
     [
      "가설 2: 풀 경로 호출 순서 확인",
      [
       "어댑터가 꺼진 오브젝트 반환 → Photon이 ViewID를 넣고 켬(Awake · OnEnable) → OnPhotonInstantiate → 풀 알림(OnGetFromPool) → AI 시작",
       "전용 상태 등록(RegisterStates)은 Start에 있었는데, Start는 첫 프레임 Update 직전에야 호출됨"
      ]
     ],
     "원인: 풀 경로에서는 AI 시작이 Start보다 먼저 일어나 아직 등록되지 않은 'Follow' 상태로 전환을 시도"
    ],
    "f": [
     "RegisterStates 호출을 Start에서 Awake 끝으로 이동 → 켜지는 순간 상태가 이미 등록됨",
     "풀 사용 규칙에 \"재사용 시 Start/Awake는 다시 안 불림, 초기화는 OnGetFromPool에서\" 주석 정리"
    ],
    "limit": [
     "초기화 순서에 의존하는 코드는 생성 경로가 바뀌면 다시 깨질 수 있음 → 풀 대상 프리팹에 공통 규칙 공유 필요"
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
    ]
   },
   {
    "title": "알림창 강제 종료 시 DOTween IndexOutOfRangeException",
    "s": [
     "포션 조합 등으로 공유 인벤 알림이 한꺼번에 들어와 알림 줄이 최대 개수를 넘으면 TweenManager.RemoveActiveTween에서 IndexOutOfRangeException"
    ],
    "cause": [
     "맨 위 줄 강제 종료 → 토큰 취소 → UniTask가 fade.Kill() 호출 (DOTween 정리 도중)",
     "ToUniTask(token)의 기본 동작은 취소돼도 정상 완료 → 후처리가 이어져 비활성화 → OnDisable에서 같은 트윈을 또 Kill"
    ],
    "f": [
     "ToUniTask(TweenCancelBehaviour.KillAndCancelAwait, token) → 취소되면 후처리를 건너뜀",
     "Stop()에서 Kill 전에 참조를 먼저 비워 재진입 시 중복 Kill 방지"
    ],
    "lesson": [
     "DOTween 콜백 안에서 이어지는 코드는 DOTween 내부 처리 도중에 실행됨 → 같은 트윈을 다시 Kill하면 위험",
     "같은 패턴을 쓰는 다른 곳은 후처리 내용이 달라 증상이 없었음 → 숨어 있다가 터지는 버그"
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
    ]
   }
  ],
  "retro": null,
  "links": [
   [
    "GitHub",
    "https://github.com/Wanghyesung/NoMorePotion"
   ]
  ],
  "role": "부팀장 · 멀티 동기화 · 세이브/로드",
  "pdf": "pdf/nomorepotion.pdf",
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
     "방 안의 몬스터가 지형을 따라 플레이어를 쫓아가는 추적 AI"
    ],
    "req": [
     "몬스터가 벽을 돌아가고 Rough(이동 비용 3)를 피해서 플레이어를 쫓아감",
     "몬스터 수가 늘어도 경로 계산 비용은 늘지 않음"
    ],
    "choice": [
     [
      "몬스터마다 A* 대신, 플레이어 기준 거리장을 한 번 계산해 공유",
      [
       "쫓는 대상이 플레이어 하나뿐이라, 플레이어 위치에서 다익스트라를 한 번만 돌려 방 전체의 “플레이어까지 거리” 표(거리장)를 만들고 모든 몬스터가 공유",
       "몬스터 N마리여도 경로 계산은 1번"
      ]
     ],
     [
      "BFS가 아닌 다익스트라",
      [
       "가중치: Normal=1, Rough=3, Wall=통과 불가 → 칸 수가 아니라 이동 비용의 합으로 최단 거리를 구해야 함"
      ]
     ]
    ],
    "impl": [
     "우선순위 큐: Unity가 사용하는 .NET Standard 2.1에는 PriorityQueue(.NET 6부터 제공)가 없어 이진 힙(MinHeap)을 직접 구현",
     "몬스터 이동: 현재 칸의 상하좌우 이웃 중 거리값이 가장 작은 칸 방향으로 이동",
     [
      "최적화",
      [
       "플레이어가 다른 타일로 옮겼을 때 + 방에 몬스터가 있을 때만 재계산",
       "거리/방문 배열과 힙 버퍼를 방마다 한 번만 만들고 재사용 → 계산할 때 GC 할당 없음"
      ]
     ]
    ],
    "result": [
     "몬스터 수와 관계없이 경로 계산은 한 프레임에 최대 1회",
     "Profiler 기준 ComputeDistanceField GC Alloc 0 B",
     "재계산 횟수: 매 FixedUpdate(초당 50회) → 플레이어가 타일을 옮길 때 && 방 내부에 스폰된 몬스터가 있을 때만 (초당 ~3회)"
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
     "매 판마다 방 배치, 방 종류, 방 안의 지형이 새로 만들어지는 던전을 생성"
    ],
    "req": [
     "만들어진 모든 방은 문에서 모든 칸까지 걸어서 갈 수 있다는 것이 보장",
     "보스방은 시작 방에서 가장 먼 방",
     "시드를 고정하면 같은 던전을 다시 생성"
    ],
    "choice": [
     [
      "방 배치: 랜덤 워크",
      [
       "현재 방에서 상하좌우로 한 칸씩 옮기며 방을 만들어, 새 방은 항상 직전 방과 연결됨",
       "이미 있는 방에 닿으면 연결만 추가해서 순환 경로도 생김"
      ]
     ],
     [
      "보스방 지정: 다익스트라가 아닌 BFS",
      [
       "방 사이 이동 비용이 모두 같아 가중치가 필요 없음",
       "몬스터 추적의 다익스트라 결과를 재사용하는 방법도 검토했지만, 용도가 달라 따로 계산"
      ]
     ],
     [
      "생성 단계 분리",
      [
       "던전 생성 알고리즘을 다른 게임 로직과 분리해, 나중에 알고리즘을 바꾸거나 확장하기 쉽게 함"
      ]
     ]
    ],
    "impl": [
     "2단계 구조: [방 그래프(DungeonGraph)] → [방 내부 타일(RoomTileGrid)]로 나눠 역할 분리",
     "방 배치: 격자 위 랜덤 워크. 이미 있는 방에 닿으면 연결만 추가해서 순환 경로도 생김",
     [
      "방 종류 배치",
      [
       "보스방: 시작 방에서 BFS로 그래프 거리를 계산해 가장 먼 방으로 지정",
       "보물방: 일반 방을 Fisher-Yates로 섞은 뒤 {일반 방 수 / 3}개 선택"
      ]
     ],
     [
      "방 내부 지형: 테두리 벽(문 칸 제외) + 내부 칸 셔플 후 비율에 따라 벽/거친지형 배치",
      [
       "연결성 검증 → 첫 번째 문에서 BFS를 돌려 방문한 칸 수 == 벽이 아닌 칸 수인지 확인",
       "고립된 구역이 있으면 다시 생성 (최대 시도 횟수 넘으면 예외 발생)"
      ]
     ],
     "시드 고정 옵션으로 문제가 난 던전을 똑같이 재현해 디버깅"
    ],
    "result": [
     "시작 방과 보스 방 사이 거리가 항상 최대가 되어 탐험하는 동선이 생김(+순환, 합류 구조)",
     "고립된 구역이나 막힌 문이 생기지 않음"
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
      "cap": "시드별 던전 생성 결과: 시드마다 방 배치가 달라지며, 보스방은 Start 방에서 BFS 거리가 가장 먼 방에 배치됨 (Seed 10: 4칸 / Seed 11: 5칸)",
      "w": 584,
      "h": 403
     }
    ]
   },
   {
    "what": "SO 이벤트 채널 (옵저버 패턴)",
    "desc": [
     "게임 시스템끼리 서로를 직접 참조하지 않고 ScriptableObject 이벤트 채널로 통신"
    ],
    "req": [
     "몬스터 사망, 방 클리어 같은 사건 하나를 여러 시스템이 받아야 함 (1:N)",
     "새 시스템(예: 사운드)을 붙일 때 기존 게임플레이 코드를 거의 고치지 않아야 함"
    ],
    "choice": [
     [
      "ScriptableObject 이벤트 채널",
      [
       "발행자는 채널에 Raise만 하고 누가 받는지 모름 → 발행자와 구독자가 서로를 참조하지 않음",
       "채널이 에셋이라 씬이 달라도 같은 채널을 공유하고, 인스펙터에서 채널만 바꿔 끼워 연결을 바꿀 수 있음"
      ]
     ]
    ],
    "impl": [
     [
      "제네릭 베이스: EventChannel<T> : ScriptableObject { event Action<T>; Raise(T) }",
      [
       "Room / ItemData / MonsterData / MonsterDeathInfo 채널은 한 줄 상속으로 추가",
       "인자가 없는 이벤트는 VoidEventChannel로 따로 둠"
      ]
     ],
     "구독: OnEnable에서 +=, OnDisable에서 -= 로 짝을 맞춰 구독 해제 누락 방지",
     [
      "1:N 예시",
      [
       "OnMonsterKilled → DropSpawner(아이템 드롭), SoundManager(효과음)",
       "OnRoomCleared → DoorGate(문 열림), DungeonCycleManager(스테이지 클리어)"
      ]
     ]
    ],
    "result": [
     "사운드 시스템을 추가할 때 기존 게임플레이 코드는 이벤트를 보내는 Raise 호출만 추가, SoundManager가 채널을 구독",
     "인스펙터에서 채널만 바꿔 끼우면 연결 관계가 바뀌므로 씬이 달라도 같은 채널 에셋을 공유할 수 있음"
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
     }
    ],
    "imgs": [
     {
      "src": "img/dungeon/event-channel.webp",
      "cap": "SO 이벤트 채널 구조: 발행자(RoomTrigger, Monster)는 채널에 Raise만 하고 구독자를 모름",
      "w": 851,
      "h": 394
     }
    ]
   },
   {
    "what": "UI 시스템 (인벤토리 · 설정 패널)",
    "desc": [
     "인벤토리, 장비창, 스탯 HUD와 설정 패널(볼륨 조절)"
    ],
    "req": [
     "인벤토리를 여는 동안에는 게임 입력이 차단되고, 설정 패널은 게임 흐름을 멈추지 않음",
     "ESC 키 하나로 설정 패널을 열고 닫을 때 동작이 겹치지 않아야 함",
     "타이틀과 스테이지에서 같은 설정 패널을 사용"
    ],
    "choice": [
     [
      "입력 차단: Action Map 단위로 끄기",
      [
       "이동 · 공격 코드마다 인벤토리가 열렸는지 확인하지 않고, Player 입력(Action Map) 자체를 꺼서 한 곳에서 차단"
      ]
     ],
     [
      "ESC: 여는 쪽과 닫는 쪽 책임 분리",
      [
       "여는 쪽은 패널이 꺼져 있을 때만, 닫는 쪽은 켜져 있을 때만 반응 → ESC 한 번에 열고 닫히는 일이 없음"
      ]
     ]
    ],
    "impl": [
     [
      "인벤토리 슬롯: inventorySize 값만큼 슬롯을 런타임에 생성하고 Grid Layout Group으로 자동 정렬",
      [
       "좌클릭 = 장착, 우클릭 = 버리기 (IPointerClickHandler)"
      ]
     ],
     [
      "UI와 게임 입력 분리: 인벤토리가 열리면 Player 입력(Action Map)을 끄고, 닫으면 다시 켬",
      [
       "아이템을 조작하는 동안 캐릭터가 이동하거나 공격하지 않음"
      ]
     ],
     [
      "ESC 책임 분리: 여는 쪽은 패널이 꺼져 있을 때만, 닫는 쪽은 켜져 있을 때만 반응",
      [
       "ESC 키 하나로 열기와 닫기가 겹치지 않음"
      ]
     ],
     [
      "설정 패널: 타이틀과 스테이지에서 같은 프리팹을 재사용",
      [
       "볼륨 슬라이더 값(0~1)을 데시벨로 변환(Log10 × 20)해 체감 볼륨과 맞춤"
      ]
     ]
    ],
    "result": [
     "인벤토리를 조작하는 동안 캐릭터가 의도치 않게 움직이거나 공격하는 문제 없음",
     "설정 패널 프리팹 하나로 타이틀과 스테이지를 모두 처리",
     "인벤토리 크기를 데이터 값 하나로 조절 (슬롯 자동 생성, 자동 정렬)"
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
      "cap": "인벤토리 조작 시 Action Map 꺼짐 (GIF)",
      "w": 1556,
      "h": 592
     },
     {
      "src": "img/dungeon/volume-slider.webp",
      "cap": "볼륨 슬라이더 OnValueChanged에서 SoundManager 연결, SetMixerVolume()에서 데시벨로 변환",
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
     "방에 들어가는 순간 문이 닫히면서 플레이어가 문 콜라이더에 끼거나 밀려남"
    ],
    "h": [
     "1차 가설: 방 트리거의 경계가 안쪽 벽면과 같아서, 플레이어가 아직 문 칸 위에 있을 때 입장 이벤트가 발생하고 플레이어 위에서 문 콜라이더가 켜짐",
     "2차 가설: 트리거를 줄여도 오른쪽·위쪽 문에서만 계속 끼어, 트리거의 위치 자체가 방 중심에서 어긋남"
    ],
    "v": [
     "Scene 뷰에서 방 트리거를 확인한 결과, 오른쪽 위로 0.5칸 치우쳐 있음을 확인",
     "짝수 크기(10×10) 방의 중심은 칸 사이의 경계인데 GetCellCenterWorld는 칸의 중심을 반환해서 0.5칸 어긋남"
    ],
    "f": [
     "중심 좌표 계산을 GetCellCenterWorld → CellToWorld(칸 모서리 기준)로 변경",
     "트리거 크기 조건을 정의하고 −3(한쪽 틈 0.5칸)으로 결정",
     "결과: 문에 끼는 현상과 트리거를 건너뛰고 방을 통과하는 경우가 모두 없어짐"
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
     "재시작하면 던전은 새로 생성되지만, 이전 판의 몬스터, 드랍 아이템, 투사체가 그대로 남아 있음"
    ],
    "h": [
     "재시작할 때 호출되는 ClearDungeon()이 오브젝트 풀에서 꺼낸 오브젝트를 정리하지 않음"
    ],
    "v": [
     "ClearDungeon()은 던전이 직접 생성한 방 콜라이더, 문, 장식, 타일만 정리하고 있었음",
     "드랍 아이템과 투사체는 다른 시스템이 풀에서 꺼낸 것이라 추적할 목록이 없었고, 몬스터는 방별 목록(spawnedMonsters)은 있었지만 정리할 때 사용하지 않았음"
    ],
    "f": [
     "몬스터: 방별 spawnedMonsters를 순회하며 풀에 반납",
     "드랍 아이템 / 투사체: OnEnable/OnDisable에서 static Active 목록에 스스로 등록/해제하게 하고, ClearDungeon()에서 일괄 반납",
     "반납할 때 OnDisable이 즉시 목록을 수정하므로, 복사본을 순회해 InvalidOperationException을 방지"
    ],
    "limit": [
     "DungeonRenderer가 투사체와 드랍 아이템의 정리까지 맡게 됨. 재시작 이벤트 채널을 발행하고 각 Spawner가 자기가 만든 오브젝트를 반납하는 구조로 개선 필요"
    ],
    "code": [
     {
      "title": "수정 후 ClearDungeon()",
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
    "what": "몬스터 AI 이동",
    "desc": [
     "몬스터가 플레이어를 추적하면서, 서로 겹치지 않도록 주변 몬스터와 거리를 유지하며 이동"
    ],
    "req": [
     "수십~수백 마리가 동시에 몰려도 서로 완전히 겹치지 않아야 함 (개별 타격감 유지)",
     "몬스터 수가 많아도 프레임 드랍이 없어야 함"
    ],
    "choice": [
     [
      "분리(separation) 벡터 + 추적 벡터 합산",
      [
       "반경 안의 다른 몬스터에게서 멀어지는 방향을 추적 방향에 더해, 겹치지 않으면서 플레이어를 쫓음"
      ]
     ],
     [
      "OverlapCircle 결과 배열 재사용",
      [
       "프레임마다 배열을 새로 만들지 않아 GC 부담을 줄임"
      ]
     ]
    ],
    "impl": [
     "Physics2D.OverlapCircle로 반경 내 몬스터를 탐지해 자신과의 벡터 차를 누적한 분리(separation) 벡터를 구하고 플레이어 추적 벡터와 합산해 최종 이동 방향을 결정",
     "OverlapCircle에서 배열을 프레임마다 생성하지 않게 하기 위해 미리 선언 후 재사용",
     "LockDir로 스킬 사용 중에는 방향을 고정시켜 이동 로직과 스킬 로직이 상태를 공유하도록 처리"
    ],
    "why": [
     "뱀서류 특성상 몬스터가 수십~수백 마리 동시에 몰릴 때 완전히 겹쳐버리면 시각적으로 뭉개지고 개별 타격감이 사라짐"
    ],
    "result": [
     "다수의 몬스터가 몰려도 서로 겹치지 않고 자연스럽게 흩어지며 추적, 배열 재사용으로 프레임 드랍 없이 동작"
    ],
    "code": [
     {
      "title": "이동 (FixedUpdate)",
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
      "code": " private void FixedUpdate()\n {\n     if( m_player == null) return;\n\n     // 분리로직 방향 (주변 몬스터로부터 밀려나는 방향)\n     Vector2 separateDir = GetSeparateDir();\n\n     Vector2 chaseDir = Vector2.zero;\n     if (LockDir == false)\n         // 평소: 실시간 플레이어 추적\n         chaseDir = GetChaseDir();\n     else\n         // 대쉬스킬 중: 고정된 방향 유지\n         chaseDir = m_prevDirection;\n\n     // 플레이어 추적 + 타 몬스터 밀려남\n     Vector2 finalDir = (chaseDir + separateDir).normalized;\n\n     // 움직임 최종 로직\n     m_monsterRb.MovePosition(m_monsterRb.position + finalDir * m_monster.Info.Speed * MoveWeight * Time.fixedDeltaTime);\n\n     bool isMoving = finalDir.sqrMagnitude > 0.01f;\n\n     // ======== 애니메이션 ========\n     if (m_animTable != null)\n     {\n         m_animTable.SetBool(eEntityState.Run, isMoving);\n     }\n\n     if (m_animator != null)\n     {\n         m_animator.SetFloat(\"Horizontal\", chaseDir.x);\n         m_animator.SetFloat(\"Vertical\", chaseDir.y);\n     }\n\n     // \n     m_prevDirection = chaseDir;\n }"
     },
     {
      "title": "분리 로직 (GetSeparateDir)",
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
      "code": "// 분리 로직 -> 나 제외 주변 몬스터 확인 후 겹치지 않도록 방향 제어\nprivate Vector2 GetSeparateDir()\n{\n    Vector2 separation = Vector2.zero;\n\n    // 반경 내 몬스터 탐색\n    int count = Physics2D.OverlapCircle(transform.position, m_checkRadius, m_contactFilter ,m_overlapBuffer);\n\n    for (int i = 0; i< count; i++)  \n    {\n        Collider2D other = m_overlapBuffer[i];\n\n        // 자기 자신 제외\n        if (other == m_myCollider) continue;\n\n        // 타 몬스터 -> 나 방향 벡터 누적\n        separation += m_monsterRb.position - other.attachedRigidbody.position;\n    }\n\n    return separation.normalized;\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/monster/ai-move.webp",
      "cap": "몬스터 AI 이동 증빙 이미지",
      "w": 318,
      "h": 215
     }
    ]
   },
   {
    "what": "몬스터 전용 스킬 데이터 설계",
    "desc": [
     "몬스터가 사용하는 액티브 스킬(Dash, Range)의 발동 흐름을 표준화한 추상 클래스",
     "쿨타임 체크 → 발동조건 체크 → 중복 실행 방지 → 스킬 동작 → 종료 처리"
    ],
    "req": [
     "새 몬스터 스킬을 추가할 때 실행 조건(쿨타임 · 발동 조건 · 중복 실행) 코드를 다시 쓰지 않아야 함"
    ],
    "choice": [
     [
      "공용 SkillData를 상속한 몬스터 전용 추상 클래스",
      [
       "몬스터 스킬마다 반복되는 조건 체크를 GameUpdate 한 곳에 모음",
       "하위 클래스는 SkillRoutine, (필요시) CanUseSkill만 구현"
      ]
     ]
    ],
    "impl": [
     "팀원이 설계한 공용 SkillData를 상속받아 Init, GameUpdate를 오버라이드",
     "GameUpdate에서 쿨타임/조건/중복실행을 순서대로 확인하고 실제 로직은 SkillRoutine(abstract)에 위임",
     "하위 클래스는 SkillRoutine, (필요시) CanUseSkill만 구현하도록 확장 지점 최소화"
    ],
    "why": [
     "공용 스킬(SkillData)은 범용적이지만 몬스터 스킬 특성상 매 스킬마다 반복 체크해야 하는 조건이 있었음. 이러한 반복을 몬스터 스킬 전용으로 구현하여 반복을 줄임",
     "새로운 스킬 추가 시, 실행 조건 코드를 다시 쓸 필요가 없게 하기 위함"
    ],
    "result": [
     "새 몬스터 스킬 추가 시 SkillRoutine만 구현하면 되고, 발동 조건 관련 코드를 매번 새로 작성할 필요가 없어짐"
    ],
    "code": [
     {
      "title": "MonsterSkillData",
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
      "code": "/// <summary>\n/// 몬스터 액티브 스킬 공통 베이스.\n/// 쿨타임 체크 -> 발동 조건 체크 -> 중복 실행 방지 -> 코루틴 실행 -> 종료 처리 흐름을 통일\n/// 실제 스킬 동작(SkillRoutine)만 하위 클래스에서 구현하도록 책임을 분리\n/// </summary>\npublic abstract class MonsterSkillData : SkillData\n{\n    protected abstract string SkillId { get; }\n\n    public override void Init(Skill skill)\n    {\n        base.Init(skill);\n        skill.CoolTimer.SetCool(SkillId, skill.Data.CoolTime, 0, false, null);\n    }\n\n    public override void GameUpdate(Skill skill)\n    {\n        Monster monster = skill.Owner as Monster;\n        if (monster == null) return;\n\n        if (!skill.CoolTimer.IsCoolComp(SkillId)) return;  // 쿨타임 체크\n        if (!CanUseSkill(monster)) return;                // 발동 조건 체크\n        if (!monster.TryStartSkill()) return;             // 중복 실행 방지\n\n        skill.CoolTimer.RefreshCool(SkillId);\n        monster.StartCoroutine(RunSkill(monster, skill)); // 코루틴 실행\n    }\n\n    /// <summary>\n    /// 쿨타임이 다 됐을 때 스킬을 발동할지 여부. (ex. RangeSkill의 사거리 체크)\n    /// </summary>\n    protected virtual bool CanUseSkill(Monster monster) => true;\n\n    private IEnumerator RunSkill(Monster monster, Skill skill)\n    {\n        yield return SkillRoutine(monster, skill);\n        monster.EndSkill();\n    }\n\n    /// <summary>\n    /// 스킬의 실제 동작. 종료 시 EndSkill()은 베이스에서 자동 호출하므로 구현부에서 호출할 필요 없음.\n    /// </summary>\n    protected abstract IEnumerator SkillRoutine(Monster monster, Skill skill);\n}"
     }
    ],
    "imgs": [
     {
      "src": "img/monster/skill-data.webp",
      "cap": "몬스터 스킬 데이터 구조",
      "w": 1600,
      "h": 941
     }
    ]
   },
   {
    "what": "근접 공격 / 피격 처리",
    "desc": [
     "사거리 내 진입 시 주기적 근접 공격, 피격 시 색상 변화 이펙트, 사망 시 오브젝트 풀 반납"
    ],
    "req": [
     "몬스터가 대량으로 생기고 사라져도 GC 부담이 커지지 않아야 함"
    ],
    "choice": [
     [
      "오브젝트 풀링 연동 (ObjectPoolManager)",
      [
       "사망 시 파괴하지 않고 풀에 반납해 재사용"
      ]
     ]
    ],
    "impl": [
     "CheckAttack에서 거리 체크 후 타이머 누적",
     "TakeDamage에서 HP 차감 및 사망 판정",
     "코루틴 기반 피격 색상 이펙트"
    ],
    "why": [
     "몬스터 대량 스폰/삭제 시 GC 부담을 줄이기 위해 오브젝트 풀링과 연동함 (ObjectPoolManager 사용)"
    ],
    "code": [
     {
      "title": "기본 근접 공격 (CheckAttack)",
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
      "code": "// ======== 기본 근접 공격 ========\nprivate void CheckAttack()\n{\n    Player target = GameManager.m_Instance.Player;\n    if (target == null) return;\n    Vector2 fiff = target.Position - transform.position;\n    float len = fiff.magnitude;\n    if(len < m_SOMonsterInfo.BaseAttackRange)\n    {\n        m_curAttackTime += Time.deltaTime;     // 사거리 이내면 공격 타이머 누적\n        if (m_curAttackTime >= m_baseAttackTime) // 타이머 도달 시 데미지\n        {\n            m_baseDamageInfo.Dmg = m_monsterInfo.Attack;\n            GameManager.m_Instance.Player.TakeDamage(m_baseDamageInfo);\n            m_curAttackTime = 0.0f;\n        }\n    }\n    else\n    {\n        m_curAttackTime = 0.0f; // 사거리에서 벗어나면 타이머 초기화\n    }\n}"
     },
     {
      "title": "피격 처리 (TakeDamage, HitEffect)",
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
      "code": "public void TakeDamage(DamageInfo _damage)\n{\n    m_monsterInfo.HP -= _damage.Dmg;\n\n    if(IsDead())\n    {\n        Die();\n    }\n    else\n    {\n        // 피격 중 중복 실행 방지\n        if (m_hitCoroutine != null)\n            StopCoroutine(m_hitCoroutine);\n        m_hitCoroutine = StartCoroutine(HitEffect());\n        SoundManager.m_Instance.PlaySfx(m_audioDamaged);\n    }\n}\n\nprivate IEnumerator HitEffect()\n{\n    m_renderer.color = m_changeColor;\n    yield return m_waitTime;\n    m_renderer.color = m_originColor;\n\n    m_hitCoroutine = null;\n}"
     }
    ]
   }
  ],
  "troubles": [
   {
    "title": "몬스터 AI 이동 떨림 현상",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EB%96%A8%EB%A6%BC%ED%98%84%EC%83%81-%ED%95%B4%EA%B2%B0",
    "s": [
     "몬스터 AI 이동 시 플레이어 근처까지 접근하면 방향이 계속 튀며 떨리는 현상 발생"
    ],
    "h": [
     "초반에는 떨림 현상이 없다가 주변 몬스터 수가 늘어날수록 증상이 심해지는 것을 관찰",
     "이를 근거로 주변 몬스터 계산(분리 로직, GetSeparateDir)이 원인일 것이라는 가설을 세움"
    ],
    "v": [
     "분리 로직 자체의 계산식(벡터 누적 후 합산)은 처음엔 문제없다고 판단함",
     "하지만 몬스터 수가 늘수록 증상이 심해진다는 점에서, chaseDir(정규화됨, 크기 1 고정)에 비해 주변 몬스터로부터 받는 separateDir의 영향이 상대적으로 너무 큰 게 아닌지 의심으로 좁혀, separateDir도 누적 이후 정규화 적용해 테스트"
    ],
    "f": [
     "GetSeparateDir() 반환 직전에 .normalized 적용"
    ]
   },
   {
    "title": "몬스터 스킬 중복 실행 버그",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%AA%AC%EC%8A%A4%ED%84%B0-%EC%8A%A4%ED%82%AC-%EC%A4%91%EB%B3%B5-%EC%8B%A4%ED%96%89-%EB%B2%84%EA%B7%B8",
    "s": [
     "Dash 스킬과 Range 스킬을 모두 가진 몬스터가 Range 스킬 사용 중(이동 정지 + 인디케이터 표시)에 Dash 스킬 쿨타임이 차면서 곧바로 이동 정지가 풀리고 인디케이터만 자리에 남는 현상 발생"
    ],
    "h": [
     "두 스킬이 각각 독립적으로 MoveWeight를 제어하고 있다는 점에 주목",
     "Range 스킬이 StopMoving()으로 이동속도를 0으로 만들어도, 이후 Dash 스킬이 쿨타임 충족 시 자신의 로직으로 MoveWeight를 다시 덮어쓸 수 있다는 가설"
    ],
    "v": [
     "Range 스킬 코루틴의 StopMoving()(MoveWeight = 0)과 Dash 스킬 코루틴의 자체 MoveWeight 제어 코드를 대조",
     "두 스킬이 서로의 실행 여부를 알지 못한 채 동일한 값(MoveWeight)을 독립적으로 건드리고 있다는 것을 코드상에서 확인"
    ],
    "f": [
     "TryStartSkill() / EndSkill()을 추가해 몬스터당 스킬 실행 여부를 bool 플래그(m_isUsingSkill)로 관리",
     "각 스킬의 GameUpdate에서 발동 직전 TryStartSkill()로 이미 다른 스킬이 실행 중인지 체크하고, 스킬 종료 시 EndSkill()로 플래그를 해제해 두 스킬의 동시 실행 자체를 원천 차단"
    ],
    "alt": [
     "초기에 Queue 기반 순차 실행을 검토했으나, Range 스킬처럼 쿨타임 외 추가 발동 조건이 있는 경우 Queue 진입 시점과 실제 발동 시점의 조건이 달라질 수 있어 적합하지 않다고 판단해 배제"
    ]
   },
   {
    "title": "오브젝트 풀링 재사용 시 몬스터가 멈추는 이슈",
    "link": "https://velog.io/@jinnnyjin/UnityC",
    "s": [
     "보스를 처치해도 스테이지가 종료되지 않는 문제 발견",
     "확인 결과 새로 스폰된 몬스터 중 일부가 플레이어를 추적하지 않고 제자리에 멈춰 있는 현상이 간헐적으로 발생"
    ],
    "h": [
     "1차 가설: RangeSkill 코루틴 중 이동속도를 0으로 만든 뒤, 코루틴이 끝까지 실행되지 못해 ResumeMoving()이 호출되지 않는 것으로 의심 → 콘솔에 오류가 없고 디버깅상 해당 코드까지 정상 도달하는 것을 확인해 기각",
     "2차 가설: 멈춘 몬스터의 MoveWeight가 0으로 고정되어 있고, 코드 내에서 이 값을 0으로 만드는 지점이 RangeSkill뿐이라는 점에서, 오브젝트 풀 재사용 시 이 값이 초기화되지 않은 채 재사용되는 것으로 의심"
    ],
    "v": [
     "Unity에서 코루틴 실행 중인 GameObject가 SetActive(false)되면 해당 코루틴이 남은 코드를 실행하지 않고 즉시 중단된다는 사실을 확인",
     "이를 근거로, RangeSkill의 WaitForSeconds 대기 중 몬스터가 사망해 오브젝트 풀로 반환되면 코루틴 마지막의 ResumeMoving()이 호출되지 못하고 MoveWeight = 0 상태가 그대로 남는다는 것을 확인",
     "스킬 대기시간 도중 정확히 사망하는 타이밍에서만 발생하는 문제라 간헐적으로만 재현되는 것과도 일치"
    ],
    "f": [
     "Monster.cs의 OnEnable()에서 체력·스탯·속도는 초기화하고 있었지만 스킬 관련 필드는 누락되어 있었음",
     "Dash/Range 스킬이 제어하는 이동 가중치·방향 필드를 MonsterAIMove의 OnEnable()에서 함께 초기화하도록 수정해 해결"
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
  "pdf": "pdf/monster.pdf"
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
   "아이템 구조: 컴포넌트 분리 · 상태 FSM · 인터페이스 · 데이터 SO",
   "아이템 네트워크 동기화: 물리 동기화 · 생성/제거 처리",
   "상호작용 · 상점/판매",
   "인게임 HUD",
   "아이템 제작 에디터 툴: 콜라이더 자동 생성 · 아이콘 캡처"
  ],
  "designs": [
   {
    "what": "아이템 구조 (컴포넌트 분리 · 상태 FSM · 인터페이스 · 데이터 SO)",
    "desc": [
     "아이템은 Placed/Grabbed/Thrown/Dropped 상태를 오가며 상태에 따라 물리 · 충돌 · 공격판정이 달라짐"
    ],
    "req": [
     "일반 아이템(판매용 7종)과 소비 아이템(부활주사기)이 같은 구조로 동작",
     "아이템 수치(가격 · 공격력 · 무게 · 희귀도)와 스폰 확률은 데이터 에셋으로 관리"
    ],
    "choice": [
     [
      "역할별 컴포넌트 4개로 분리",
      [
       "한 클래스에 몰지 않고, 필요한 값과 동작은 Init 매개변수로만 넘겨 컴포넌트끼리 서로 직접 참조하지 않음"
      ]
     ],
     [
      "상태 전환은 ChangeState 한 곳에서만",
      [
       "물리 · 콜라이더 · 히트박스를 상태 하나가 같이 결정 → 설정이 여러 곳에 흩어지지 않음"
      ]
     ],
     [
      "소비 아이템은 인터페이스(IUsable)로 구분",
      [
       "ItemHit은 IUsable이 붙어있는지만 확인 → 소비 아이템 추가 시 새 컴포넌트 1개"
      ]
     ]
    ],
    "impl": [
     [
      "컴포넌트 분리: 한 클래스에 몰지 않고 역할 별 4개로 분리",
      [
       {
        "table": {
         "head": [
          "컴포넌트",
          "역할"
         ],
         "rows": [
          [
           "Item",
           "상태 관리, 다른 컴포넌트 초기화 · 연결"
          ],
          [
           "ItemPhysics",
           "Rigidbody · 콜라이더 ON/OFF · 정지 판정"
          ],
          [
           "ItemHit",
           "적중 판정 · 아이템 사용 (피해 적용은 팀원의 DamageSource와 연동)"
          ],
          [
           "ItemNetwork",
           "RPC 송수신만 담당"
          ]
         ]
        }
       },
       "초기화 순서는 Item.Awake에서 Init으로 직접 호출 → Awake 실행 순서가 보장되지 않는 문제 회피",
       "필요한 값과 동작은 Init 매개변수로 넘겨 컴포넌트끼리 서로 직접 참조하지 않음",
       "Shoot · Drop · Stop 실행 메서드는 private으로 두고 ItemNetwork에 콜백으로만 전달 → 던지기 · 내려놓기 · 정지 보정은 RPC 수신으로만 실행됨 (외부에서 직접 호출 불가)",
       "잡기는 로컬에서 먼저 적용(ApplyGrab)하고, 팀원이 구현한 플레이어 RPC가 다른 클라이언트에 전파"
      ]
     ],
     [
      "상태 FSM: Placed/Grabbed/Thrown/Dropped ⇒ 전환은 ChangeState 한 곳에서만",
      [
       {
        "table": {
         "head": [
          "상태",
          "물리",
          "콜라이더",
          "히트박스"
         ],
         "rows": [
          [
           "Placed",
           "Kinematic",
           "ON(레이캐스트)",
           "OFF"
          ],
          [
           "Grabbed",
           "Kinematic",
           "OFF",
           "OFF"
          ],
          [
           "Dropped",
           "ON",
           "ON",
           "OFF"
          ],
          [
           "Thrown",
           "ON",
           "ON",
           "ON"
          ]
         ]
        }
       },
       "물리 · 콜라이더 · 히트박스를 상태 하나가 같이 결정",
       "잡기는 Placed에서만 허용(CanGrab) → 날아가는 중이거나 누가 든 아이템은 잡을 수 없음"
      ]
     ],
     [
      "인터페이스로 상호작용 대상 분리",
      [
       "IInteractable: 줍는 대상(아이템)",
       "IInteractObject: 사용하는 대상(문 · 상점 · 탈출버튼)",
       "IUsable: 적중 시 사용되는 소비 아이템, TryUse 성공 시 소모, 실패 시 일반 아이템처럼 피해 + 다시 주울 수 있음",
       "ItemHit은 IUsable이 붙어있는지만 확인"
      ]
     ],
     [
      "데이터 분리 (ScriptableObject)",
      [
       "ItemDataSO: 이름 · 희귀도 · 가격 · 공격력 · 무게 (무게는 Rigidbody 질량에 반영)",
       "ItemSpawnTableSO: 희귀도별 가중치 + 아이템 목록, Tier1~3 테이블을 구역별로 연결"
      ]
     ],
     [
      "피벗과 무관한 배치 기준점 (ColliderBoundsUtil)",
      [
       "모델마다 피벗 위치가 달라 루트 위치를 그대로 쓰면 아이템이 바닥에 묻히거나 뜸",
       "콜라이더 상자의 꼭짓점 8개를 루트 좌표계로 변환해 ‘똑바로 선 기준’ 바닥면 중심(UprightBottomCenter)을 계산",
       "이 값 하나를 손에 들기(소켓) · 놓기/던지기 시작 위치 · 스폰 배치 · 상점 생성 4곳에서 공통 사용",
       "배치 공식: rootPos = 기준점 - rot * bottomCenter"
      ]
     ]
    ],
    "result": [
     "아이템 8종(일반 아이템 7 + 부활주사기)이 같은 프리팹 구조(Item_Base Variant) 위에서 동작",
     "소비 아이템 추가 시 수정 범위: 새 IUsable 컴포넌트 1개",
     "상태 전환 지점 1곳 → 물리 · 콜라이더 · 히트박스 설정을 한 곳에서만 관리",
     "배치 기준점 계산 1곳 → 모델별 피벗 보정값을 따로 넣지 않고 들기 · 스폰 · 상점 생성 위치가 모두 맞음"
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
      "title": "IUsable 사용 우선 판정",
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
      "cap": "부활주사기 프리팹 → 컴포넌트 추가만으로 소비 아이템 구현",
      "w": 537,
      "h": 307
     }
    ]
   },
   {
    "what": "아이템 네트워크 동기화 (물리 동기화 · 생존/제거 처리)",
    "desc": [
     "던진 아이템의 물리와, 아이템 생성 · 제거 · 골드 변경을 모든 클라이언트에서 같은 결과로 맞추는 동기화"
    ],
    "req": [
     "던진 아이템이 모든 클라이언트에서 같은 궤적으로 날아가 같은 위치에 멈추고 피해는 한번만 들어감",
     "스폰 · 판매 · 구매 · 소비로 아이템이 생기거나 사라질 때 + 골드가 바뀔 때 결과가 한번만 일어남"
    ],
    "choice": [
     [
      "① 물리 동기화",
      [
       "위치를 계속 보내는 방식(PhotonTransformView) 대신 시작조건 동기화. 던질 때 시작 위치 · 회전 · 힘 3개 값만 RPC(All)로 보내고 각 클라이언트가 같은 조건으로 물리를 직접 계산 → 비행 중에는 패킷을 보내지 않음, 아이템 수가 늘어도 비행 중 트래픽 0"
      ]
     ],
     [
      "② 생성 · 제거 처리",
      [
       "결과가 하나여야 하는 작업(생성 · 삭제 · 골드 변경)은 MasterClient 한 곳에서만 처리. 일반 Client는 RPC(MasterClient)로 요청만 보내고 Master가 검증 → 실행 → 연출 RPC(All). PhotonNetwork.InstantiateRoomObject로 생성 → Master가 나가도 아이템이 사라지지 않음"
      ]
     ]
    ],
    "impl": [
     [
      "① 물리 동기화: 모두가 같은 결과를 봄",
      [
       "적중 판정은 던진 사람 컴퓨터 한 곳에서: Shoot RPC 수신 시 PhotonMessageInfo.Sender.IsLocal로 판정 컴퓨터를 지정. 판정 컴퓨터만 피해 · 사용판정, 나머지는 물리 반응 + 이펙트만, isHit 플래그로 1회 적중 보장. 던진 사람 본인은 적중 대상에서 제외 (OwnerActorNr 비교)",
       "정지 보정: 물리 결과는 클라이언트마다 조금씩 달라질 수 있으므로 판정 컴퓨터가 정지를 감지하면 최종 위치 · 회전을 RPC(Others)로 보내 맞춤. 정지 판정은 선속도 · 각속도 모두 기준 이하인 상태가 0.2초 이상 유지. 이미 누가 주운 아이템(Grabbed)이면 보정을 무시 → 들고 있는 아이템이 튀지 않음",
       "요청과 결과 분리: PlayerGrabber는 던지기 · 내려놓기를 요청만 하고 들고 있는 아이템을 바로 비우지 않음 → RPC 수신으로 아이템 상태가 Grabbed에서 바뀐 것을 LateUpdate에서 확인한 뒤 해제. 잡기 알림은 Item.Grabbed static 이벤트로 보내고, 각 플레이어가 자기 ActorNumber만 걸러 처리 → 아이템은 플레이어를 몰라도 됨"
      ]
     ],
     [
      "② 생성 · 제거 처리: 한 번만 일어남",
      [
       "중복 삭제 방지: Item.TryMarkRemoved() 하나로 판매 · 사용 삭제 경로를 통일 → 같은 아이템이 여러번 트리거되거나 판매와 사용이 겹쳐도 1회만 처리",
       "실패해도 손해 없는 구매 순서: 검증 → 빈자리 확인 → 골드 차감 → 생성 (빈자리는 Physics.CheckBox로 Item 레이어만 검사)",
       "스폰: 스폰 포인트를 Fisher-Yates 부분 셔플로 중복 없이 선택 → 희귀도 가중치 합에서 누적 구간으로 등급 추첨 → 해당 등급 아이템 중 무작위 선택"
      ]
     ]
    ],
    "result": [
     "던지기 1회당 RPC 2회(출발 1 + 정지 보정 1), 비행 중 추가 패킷 없음",
     "피해 판정은 인원 수와 관계없이 1회",
     "판매 · 구매 · 소비 모두 골드 변경과 삭제가 1회로 보장"
    ],
    "limit": [
     "PhysX는 클라이언트 간 결정적이지 않아 비행 중 궤적이 조금씩 다를 수 있음 → 정지 보정으로 최종 위치만 맞춤",
     "다른 클라이언트는 RPC 지연(RTT/2)만큼 늦게 출발하고, 비행 중 움직이는 플레이어와 부딪히면 화면마다 튕기는 모습이 다를 수 있음",
     "적중은 던진 사람 화면 기준이라 다른 화면에서는 빗나간 것처럼 보일 수 있음",
     "잡기는 로컬 우선 적용이라 두 명이 거의 동시에 같은 아이템을 잡는 경우는 별도 검증이 필요"
    ],
    "code": [
     {
      "title": "Shoot 송수신 · 판정 컴퓨터 지정",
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
      "title": "판정 컴퓨터에서만 적중 처리",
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
      "cap": "증빙 이미지 1",
      "w": 1600,
      "h": 1067
     },
     {
      "src": "img/infectstella/sync-spawn.webp",
      "cap": "증빙 이미지 2",
      "w": 1600,
      "h": 853
     }
    ]
   },
   {
    "what": "아이템 제작 에디터 툴 (콜라이더 자동 생성 · 아이콘 캡처)",
    "desc": [
     "새 아이템 모델을 추가할 때 콜라이더와 HUD 아이콘을 에디터에서 생성",
     "메뉴: Tools/Item/Model 콜라이더 생성, Tools/Item/Model Convex 콜라이더 생성, Tools/Item/Capture Icons"
    ],
    "req": [
     "새 아이템을 추가할 때 콜라이더 작업과 아이콘 촬영 · 편집 · 연결을 손으로 반복하지 않아야 함",
     "모든 아이템 아이콘이 같은 각도 · 크기로 나와야 함 (HUD 톤 통일)",
     "툴로 만든 결과를 Ctrl + Z로 되돌릴 수 있어야 함"
    ],
    "choice": [
     [
      "콜라이더: Box와 Convex 두 방식",
      [
       "단순한 모양은 BoxCollider 1개, 불규칙한 모양은 메시마다 Convex MeshCollider"
      ]
     ],
     [
      "아이콘: 열린 씬과 분리된 미리보기 씬에서 촬영",
      [
       "EditorSceneManager.NewPreviewScene 사용 → 작업 중인 씬에 영향 없음 (PreviewRenderUtility 크래시 → 트러블 슈팅 2)"
      ]
     ]
    ],
    "impl": [
     [
      "콜라이더 자동생성 (ItemColliderFitter)",
      [
       "Box 방식: Model 아래 렌더러 범위를 합쳐(Encapsulate) BoxCollider 1개 (단순한 모양)",
       "Convex 방식: 메시마다 Col_ 자식 + Convex MeshCollider (불규칙한 모양)",
       "두 방식 혼용 차단, 메시 자식에 잘못 붙은 콜라이더 · 메시 Read/Write 꺼짐 경고",
       "모든 생성/삭제를 Undo에 기록 → Ctrl + Z로 되돌리기 가능",
       "생성된 콜라이더는 런타임에서 아이템 바닥 중심 계산(소켓 · 스폰 배치 기준점)에도 사용"
      ]
     ],
     [
      "아이콘 캡처 (ItemIconCapturer)",
      [
       "EditorSceneManager.NewPreviewScene으로 열린 씬과 분리된 미리보기 씬에서 촬영",
       "렌더러 범위에 맞춰 직교 카메라 크기 · 거리 자동 조절, 투명 배경 256 × 256 PNG 저장",
       "저장한 PNG를 Sprite로 임포트 설정 → SerializedObject로 ItemDataSO.icon에 자동 연결",
       "try/finally로 미리보기 씬 · RenderTexture 정리 보장"
      ]
     ]
    ],
    "result": [
     "신규 아이템 추가 작업: 콜라이더 수작업 + 아이템 촬영/편집/연결 → 메뉴 2번 클릭",
     "아이템을 같은 각도 · 크기로 일괄 생성 (HUD 톤 통일)"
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
      "title": "SO 아이콘 자동 연결",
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
    ]
   },
   {
    "what": "이벤트 기반 상호작용 & HUD",
    "desc": [
     "시선 앞의 아이템/오브젝트(문, 상점, 탈출 버튼)를 감지해 등급별 테두리 정보창과 키 안내 표시",
     "들고 있는 아이템, 체력, 감염 상태, 탈출 정산 결과를 HUD에 표시"
    ],
    "req": [
     "UI는 보고 있는 대상이나 상태가 바뀔 때만 갱신",
     "새 상호작용 오브젝트를 추가할 때 HUD 안내 · E키 상호작용이 따로 작업 없이 연결돼야 함",
     "플레이어 코드는 UI를 몰라야 함 (UI 교체 · 테스트 시 플레이어 수정 불필요)"
    ],
    "choice": [
     [
      "이벤트 구독 방식",
      [
       "플레이어는 이벤트만 발생시키고 각 View(HeldItemView, InteractInfoView, KeyPromptView)가 구독"
      ]
     ],
     [
      "상호작용 대상은 인터페이스로 구분",
      [
       "IInteractable(아이템) / IInteractObject(문·상점·버튼) → E키 하나에서 줍기 / 내려놓기 / 상호작용 분기"
      ]
     ]
    ],
    "impl": [
     [
      "탐지: PlayerInteractor가 LateUpdate에서 시선 레이캐스트 → 대상이 바뀔 때만 이벤트 발생 (레이캐스트는 매 프레임, UI 갱신은 대상 · 상태가 바뀔 때만)",
      [
       "보고 있는 아이템을 다른 사람이 집는 경우처럼 대상은 그대로이고 상태만 바뀌면 KeyPromptView가 CanGrab 값만 비교해 바뀔 때 갱신",
       "IInteractable(아이템) / IInteractObject(문·상점·버튼) 구분으로 E키 하나에서 줍기 / 내려놓기 / 상호작용 분기"
      ]
     ],
     [
      "HUD는 구독만: PlayerGrabber.HeldItemChanged, PlayerInteractor.targetChanged 등을 각 View(HeldItemView, InteractInfoView, KeyPromptView)가 구독",
      [
       "플레이어 코드는 UI를 모름 → UI 교체 · 테스트 시 플레이어 수정 불필요",
       "HeldItemChanged는 모든 클라이언트에서 발생하므로 HUD는 GameManager에 등록된 내 플레이어의 컴포넌트만 연결"
      ]
     ],
     "데이터 분리: 등급별 테두리 색(RarityFrameSO), 안내 문구(InteractPromptSO)를 SO로 관리",
     "패널 표시 연출은 MMF(Feel)로 처리"
    ],
    "result": [
     "UI 갱신은 대상 · 상태가 바뀔 때만",
     "상호작용 오브젝트 추가 시 IInteractObject 구현만으로 HUD 안내 · E키 상호작용이 자동 연결"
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
    ]
   }
  ],
  "troubles": [
   {
    "title": "던진 아이템이 클라이언트마다 다른 위치 · 시간에 착지",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%A9%80%ED%8B%B0%ED%94%8C%EB%A0%88%EC%9D%B4%EC%97%90%EC%84%9C-%EB%8D%98%EC%A7%84-%EC%95%84%EC%9D%B4%ED%85%9C%EC%9D%98-%EC%B0%A9%EC%A7%80-%EC%9C%84%EC%B9%98%EA%B0%80-%ED%81%B4%EB%9D%BC%EC%9D%B4%EC%96%B8%ED%8A%B8%EB%A7%88%EB%8B%A4-%EB%8B%A4%EB%A5%B8-%EC%9D%B4%EC%8A%88-Photon-PUN2",
    "s": [
     "Actor 1이 긴 큐브를 던졌을 때 화면마다 비행 시간이 약 1초, 정지 위치가 약 0.8m 차이 남",
     "다른 화면이 먼저 도착하는 경우도 있어 단순 네트워크 지연은 아님",
     "테스트 환경: PC 1대, Unity Multiplayer Play Mode로 클라이언트 3개 실행 (Photon PUN2)"
    ],
    "h": [
     "가설 1) 시작 위치 차이: 당시 잡기가 동기화되지 않아, 다른 화면의 아이템은 놓여 있던 자리에서 출발했을 수 있음",
     "가설 2) 시작 회전 차이: 기존 시작 조건은 위치 + 힘뿐이라 회전이 화면마다 다를 수 있음. 모서리가 있는 모양은 출발 자세에 따라 튕기는 방향이 달라짐"
    ],
    "v": [
     "가설 1: 받은 startPos로 아이템을 옮긴 뒤 물리를 켬 → 시작 위치는 모든 화면에서 (-0.57, 3.28, 8.22)로 같아졌지만 착지 결과는 여전히 다름",
     [
      "가설 2: 출발 시 시작 회전, 정지 시 비행 시간 · 위치 · 회전을 로그로 남기고, 모양만 다른 구와 큐브를 같은 조건으로 던져 비교",
      [
       "구: 시작 회전이 달라도 비행 시간 · 정지 위치가 거의 같음 → 어느 방향이든 모양이 같아 궤적에 영향 없음",
       "큐브: 시작 회전이 다르자 비행 시간이 약 1초 차이 남 → 모서리가 닿는 각도가 달라 튕김이 달라짐",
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
     "원인: 시작 조건에 회전이 빠져 있었음 → 다른 화면의 아이템은 손에 들린 적이 없어 바닥에 놓였던 자세 그대로 출발"
    ],
    "f": [
     "Shoot RPC로 시작 위치 · 회전 · 힘 3개 값을 전송",
     "받는 쪽은 시작 자세를 먼저 맞추고 → Thrown 전환(물리 켜짐) → Launch 순서로 실행",
     [
      "결과: 비행 시간 · 정지 위치 · 정지 회전이 모든 화면에서 같아짐 (비행 중 추가 패킷 없이 RPC 1회)",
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
     "Unity의 3D 물리 엔진(PhysX)은 서로 다른 PC 사이에서 같은 결과를 보장하지 않음. 이번 결과는 PC 1대에서 확인한 것으로, 계산 환경이 같아 결과가 일치하기 쉬운 조건이었음",
     "그래서 이후 판정 컴퓨터가 정지를 감지하면 최종 위치 · 회전을 한 번 더 보내는 정지 보정을 추가 → 현재는 시작과 끝만 맞추는 구조",
     "개선 방향: 판정 컴퓨터에서 충돌이 일어날 때마다 그 시점의 위치 · 회전 · 속도를 보내 중간에도 맞추기 (충돌은 클라이언트마다 다르게 일어날 수 있어 판정 컴퓨터 한 곳에서만 전송)"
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
    ]
   },
   {
    "title": "아이콘 캡처 툴 실행 시 에디터 크래시 (PreviewRenderUtility)",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EC%97%90%EB%94%94%ED%84%B0-%EC%82%AC%EC%9A%A9-%EC%A4%91-%ED%81%AC%EB%9E%98%EC%8B%9C",
    "s": [
     "열린 씬에 영향을 주지 않으려고 인스펙터 미리보기용 PreviewRenderUtility로 아이콘 캡처 툴(Tools/Item/Capture Icons)을 구현",
     "메뉴 실행 시 예외가 발생한 뒤 Unity 에디터 자체가 크래시되며 종료",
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
     "가설 1) 내 코드에서 프리팹 인스턴스나 카메라가 null",
     "가설 2) 예외 자체보다, 예외 이후 에디터가 공유하는 상태가 망가진 것이 크래시 원인",
     "가설 3) PreviewRenderUtility를 정해진 방식대로 쓰지 않음"
    ],
    "v": [
     "가설 1: 직전 단계(TryGetRendererBounds, SetupCamera)는 정상 통과하고 예외 위치는 PreviewRenderUtility.Render 내부 → 내가 넘긴 값이 아니라 API 내부 상태가 준비되지 않은 것",
     "가설 2: ②의 크래시 지점은 내 코드가 아닌 Scene 뷰 그리기 → 내 함수는 끝났는데 에디터 전체가 공유하는 렌더 설정이 NULL을 가리키는 상태로 남아 있음",
     "가설 3: PreviewRenderUtility는 BeginPreview / BeginStaticPreview → Render → EndPreview 짝으로 쓰는 도구인데, 이 과정을 건너뛰고 targetTexture를 직접 지정한 뒤 Render()만 호출했음",
     [
      "원인 (로그와 API 동작으로 추론)",
      [
       "1. 사용 순서를 지키지 않아 Render() 내부에서 NullReferenceException 발생",
       "2. Render()는 그리는 동안 에디터의 조명 · 렌더 설정을 미리보기 씬 쪽으로 잠시 바꿨다가 되돌리는데, 중간에 예외가 나 되돌리는 처리가 실행되지 않음",
       "3. finally의 preview.Cleanup()이 미리보기 씬을 정리 → 렌더 설정이 이미 사라진 씬을 가리키는 상태가 됨",
       "4. 다음 프레임에 Scene 뷰가 RenderSettings.fog를 읽다가 NULL을 만나 크래시",
       "try/finally로 내가 만든 리소스는 정리했지만, API가 내부에서 바꿔 둔 전역 상태까지는 되돌릴 수 없었음"
      ]
     ]
    ],
    "f": [
     [
      "내부에서 전역 상태를 바꾸는 PreviewRenderUtility 대신 미리보기 씬과 카메라를 직접 만들어 그 씬만 그리도록 변경",
      [
       "EditorSceneManager.NewPreviewScene()으로 열린 씬과 분리된 씬 생성",
       "카메라를 그 씬에 넣고 camera.scene = previewScene으로 그 씬만 그리도록 지정, camera.Render()로 한 번만 그림 (에디터 렌더 설정을 바꾸지 않음)",
       "미리보기 씬에는 기본 조명이 없어 Directional Light를 직접 추가",
       "finally에서 ClosePreviewScene → 복사본 · 카메라 · 조명이 함께 정리됨"
      ]
     ],
     "결과: 크래시 없이 아이템 8종 아이콘을 일괄 생성하고 ItemDataSO.icon에 자동 연결, 같은 각도 · 크기 · 조명으로 HUD 톤 통일"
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
     "해결 후: 아이템 8종 아이콘 일괄 생성 결과"
    ],
    "limit": [
     "원본 크래시 로그 파일을 보관하지 못했고 수정 전 코드로 재현하지 않아, 원인 2~3번은 남아 있는 로그 두 줄과 API 동작 방식으로 추론한 것",
     "확실히 하려면 재현 후 BeginStaticPreview / EndStaticPreview를 붙이면 해결되는지, Scene 뷰를 닫아도 크래시가 나는지 확인 필요",
     "Editor.log는 에디터를 다시 켤 때마다 덮어써지므로, 크래시 직후 바로 따로 저장해야 함"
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
    "title": "static 필드에서 NameToLayer 호출 시 아이템 전체가 동작하지 않음",
    "link": "https://velog.io/@jinnnyjin/UnityC-%EB%A0%88%EC%9D%B4%EC%96%B4-%EB%A7%88%EC%8A%A4%ED%81%AC",
    "s": [
     "콜라이더가 Item 레이어가 아니면 판매 구역에서 감지되지 않아, 프리팹 설정 실수를 바로 경고하는 검사 기능을 추가함",
     "레이어 번호를 매번 구하지 않으려고 private static readonly int ItemLayer = LayerMask.NameToLayer(\"Item\");처럼 필드에서 미리 구함",
     "실행 시 아이템마다 UnityException: NameToLayer is not allowed to be called from a MonoBehaviour constructor (or instance field initializer)와 TypeInitializationException이 대량 발생 → 레이어 검사뿐 아니라 아이템 전체가 동작하지 않음"
    ],
    "h": [
     "가설 1) 레이어 이름이 없거나 오타",
     "가설 2) NameToLayer를 호출하는 시점이 문제",
     "가설 3) static만 빼면 해결되는가"
    ],
    "v": [
     "가설 1: NameToLayer는 레이어를 못 찾으면 예외가 아니라 -1을 반환 → 예외가 났으므로 기각",
     "가설 2: 스택 트레이스에 .cctor(static 생성자)가 있고 에러 문구에 constructor / field initializer가 명시됨 → 호출 시점 문제로 확인",
     "가설 3: 에러 문구에 instance field initializer도 포함됨 → 일반 필드 초기화도 같은 제한을 받으므로, 문제는 static 여부가 아니라 필드 선언에서 Unity API로 값을 구하는 방식 자체",
     "원인: static readonly 필드 초기화는 static 생성자에서 실행되는데, 이 시점에는 Unity API 호출이 막혀 예외 발생 → static 생성자가 실패하면 .NET 규칙상 타입 초기화 실패 상태가 고정되어, 이후 ItemPhysics에 접근할 때마다 TypeInitializationException 발생 → ItemPhysics 전체를 쓸 수 없게 됨"
    ],
    "f": [
     "필드에는 Unity API 호출이 아닌 레이어 이름 문자열만 const string으로 둠",
     "NameToLayer 호출은 시점이 명확한 Init(Item.Awake에서 호출)으로 옮김",
     "결과: 에러 없이 아이템이 정상 동작하고, Item 레이어가 아닌 콜라이더는 경고 로그로 바로 확인 가능"
    ],
    "alt": [
     "static int? + ??=로 한 번만 구하는 캐싱도 검토했지만, 아이템 수에 비해 NameToLayer 비용이 무시할 수준이라 단순한 방법을 선택"
    ],
    "s_imgs": [
     {
      "src": "img/infectstella/error-log.webp",
      "cap": "에러 로그",
      "w": 1424,
      "h": 613
     }
    ],
    "limit": [
     "필드 선언에서 바로 값을 넣는 코드는 실행 시점이 드러나지 않음 → Unity API가 필요한 초기값은 Awake · Init처럼 시점이 명확한 곳에서 구해야 함",
     "지금은 플레이해야 경고가 뜨므로, 콜라이더 자동 생성 툴에서 레이어까지 지정하거나 OnValidate에서 검사하면 플레이 전에 막을 수 있음"
    ],
    "code": [
     {
      "title": "수정 전 · 후 코드",
      "file": "ItemPhysics.cs",
      "lines": [
       [
        9,
        9
       ],
       [
        28,
        40
       ],
       [
        121,
        138
       ]
      ],
      "gh": [
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemPhysics.cs#L9-L9",
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemPhysics.cs#L28-L40",
       "https://github.com/Jinnnyjin/Infectstellar_NetworkTeamProject/blob/bd2b8f156f272c50fc88c4145f86ede05114bb42/Infectstellar/Assets/JHJ/Scripts/Item/ItemPhysics.cs#L121-L138"
      ],
      "note": "수정 전 코드는 커밋 기록에 없어 수정 후 코드로 연결",
      "code": "// 수정 전: static 필드 초기화에서 Unity API 호출\nprivate static readonly int ItemLayer = LayerMask.NameToLayer(\"Item\");\n\n// 수정 후: 문자열은 Unity API 호출이 아니므로 필드에 둠\nprivate const string ITEM_LAYER_NAME = \"Item\";\n\n// Item.Awake에서 호출\npublic bool Init(float mass)\n{\n    rb = GetComponent<Rigidbody>();\n    colliders = GetColliders(transform);\n\n    if (!HasEnabledCollider())\n        return false;\n\n    WarnIfNotItemLayer();\n\n    rb.mass = mass;\n    return true;\n}\n\nprivate void WarnIfNotItemLayer()\n{\n    // Unity API 호출이 허용되는 시점(Init)에 레이어 번호를 구함\n    int itemLayer = LayerMask.NameToLayer(ITEM_LAYER_NAME);\n\n    if (itemLayer == -1)\n    {\n        Debug.LogWarning($\"[ItemPhysics] '{ITEM_LAYER_NAME}' 레이어가 프로젝트에 없음\", this);\n        return;\n    }\n\n    foreach (Collider collider in colliders)\n    {\n        if (collider.gameObject.layer != itemLayer)\n        {\n            Debug.LogWarning($\"[ItemPhysics] {gameObject.name}의 콜라이더 오브젝트 '{collider.gameObject.name}'가 Item 레이어가 아님, 판매 구역에서 감지되지 않음\", collider);\n        }\n    }\n}"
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
    null
   ]
  ],
  "role": "팀장 · 아이템 시스템 & 네트워크 동기화",
  "pdf": "pdf/infectstella.pdf",
  "thumb": "img/infectstella/card.webp"
 }
};

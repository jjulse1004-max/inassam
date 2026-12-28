"""설정 파일(낭독설정.json) 읽기. 빠진 값은 DEFAULTS로 채운다."""
import copy
import json
import os

DEFAULTS = {
    "version": 1,
    "language": "ko",                 # 글의 주 언어 (Supertonic 3은 31개 언어, Supertonic 2는 ko·en·es·pt·fr)
    "engine": {
        "name": "supertonic-3",       # supertonic-3 | supertonic-2 | qwen3-tts | command
        "model_dir": "~/models/supertonic-3",
        "voice": "F1",                # F1~F5(여성), M1~M5(남성)
        "en_voice": None,             # 영어 문장 목소리. 비우면 voice와 같음
        "steps": 8,                   # 품질 단계. 줄이면 빨라지고 조금 거칠어짐
        "command": None,              # name이 command일 때: "{text_file}" "{out_wav}" "{lang}" "{voice}" 자리표시를 쓴 명령
        "qwen_model": "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",  # qwen3-tts일 때 (1.7B도 있음)
        "device": "auto",             # qwen3-tts일 때: auto | cpu | cuda
        "jobs": 0                     # 동시에 낭독할 프로세스 수. 0 = 자동(Supertonic은 코어 수, 최대 4), 1 = 한 줄로
    },
    "reading": {
        "speed": 1.0,                 # 파일 자체 속도 0.8~2.5 (플레이어에서도 배속 조절 가능하니 보통 1.0)
        "pause": 0.35,                # 문장 사이 쉼(초)
        "english": "read",            # read: 영어 문장은 영어로 읽기 | skip: 건너뛰기
        "script": True                # 낭독 대본: 숫자·영문·기호를 소리 나는 한글로 푼 문장을 목소리에만 준다(한국어 글)
    },
    "filters": {                      # true = 걸러 내고 읽지 않음
        "hanja": True,                # 한자 병기 교사(敎師)
        "citations": True,            # 본문 인용 (김철수, 2019), Archer(1995)
        "footnote_marks": True,       # 본문 각주 번호 ¹ [1] 했다1)
        "footnotes": True,            # 쪽 아래 각주 본문
        "tables": True,               # 표 칸 (캡션 '표 1'은 읽음)
        "figure_captions": False,     # 그림 캡션까지 빼기
        "references": True,           # 참고문헌부터 끝까지
        "english_abstract": True,     # 끝에 붙은 영문 초록
        "front_matter": True,         # 학술지 정보·DOI·이메일·접수일
        "page_headers": True          # 쪽마다 되풀이되는 머리말·쪽번호
    },
    "chapters": {
        "split": True,                # 장별 파일로 나누기
        "full_file": False             # 글 하나를 통째로 이은 파일도 만들기
    },
    "study": {
        "enabled": True,              # 장마다 사전 질문·핵심 요약·떠올려 보기 퀴즈
        "pre_questions": 1,
        "summary_sentences": 3,
        "quiz": 3,
        "answer_wait": 5.0            # 퀴즈 질문 뒤 정답까지 멈춤(초)
    },
    "player": {
        "title": "오디오북 플레이어",
        "order": "year",              # year: 연도순 | added: 추가한 순서
        "background": ["rain", "fire", "stream", "birds", "cafe"],   # 고를 배경음(실제 녹음, CC0). 빈 목록이면 배경음 칸 없음
        "chime": True,                # 장 바뀔 때 알림음
        "captions": True,             # 지금 읽는 문장 자막
        "storage_key": None           # 이어 듣기 저장 이름. 비우면 제목으로 만듦
    },
    "delivery": "player-page"         # player-page | mp3-files | folder | drive
}

BACKGROUNDS = {"rain": "빗소리", "fire": "장작불", "stream": "시냇물", "birds": "새소리", "cafe": "카페"}
ENGINES = ("supertonic-3", "supertonic-2", "qwen3-tts", "command")
VOICES = [f"F{i}" for i in range(1, 6)] + [f"M{i}" for i in range(1, 6)]
QWEN_VOICES = ["sohee", "vivian", "serena", "uncle_fu", "dylan", "eric", "ryan", "aiden", "ono_anna"]


def voices_for(engine):
    return QWEN_VOICES if engine == 'qwen3-tts' else VOICES if engine.startswith('supertonic') else []


def _merge(base, over):
    for k, v in (over or {}).items():
        if isinstance(v, dict) and isinstance(base.get(k), dict):
            _merge(base[k], v)
        else:
            base[k] = v
    return base


def load(path):
    cfg = copy.deepcopy(DEFAULTS)
    if path and os.path.exists(path):
        _merge(cfg, json.load(open(path, encoding='utf-8')))
    validate(cfg)
    return cfg


def validate(cfg):
    e, r = cfg['engine'], cfg['reading']
    if e['name'] not in ENGINES:
        raise SystemExit(f"engine.name은 {ENGINES} 가운데 하나여야 해요: {e['name']}")
    if e['name'] != 'command':
        vs = voices_for(e['name'])
        for v in (e['voice'], e['en_voice'] or e['voice']):
            if str(v).lower() not in [x.lower() for x in vs]:
                raise SystemExit(f"{e['name']} 목소리는 {vs} 가운데 하나여야 해요: {v}")
    if e['name'] == 'command' and not e.get('command'):
        raise SystemExit('engine.name이 command면 engine.command에 명령을 적어 주세요')
    if not 0.8 <= float(r['speed']) <= 2.5:
        raise SystemExit('reading.speed는 0.8~2.5 사이로 주세요')
    if r['english'] not in ('read', 'skip'):
        raise SystemExit('reading.english는 read 또는 skip이에요')
    if int(e.get('jobs') or 0) < 0:
        raise SystemExit('engine.jobs는 0(자동) 이상이에요')
    if cfg['player']['order'] not in ('year', 'added'):
        raise SystemExit('player.order는 year 또는 added예요')
    old = [b for b in cfg['player']['background'] if b in ('brown', 'ambient')]
    if old:  # 첫 공개본(코드로 만든 소리)의 이름. 지금은 실제 녹음 5종만 있다
        print(f'알림: 배경음 {old}는 없어져서 뺐어요. 지금 고를 수 있는 것: {list(BACKGROUNDS)}')
        cfg['player']['background'] = [b for b in cfg['player']['background'] if b not in old]
    bad = [b for b in cfg['player']['background'] if b not in BACKGROUNDS]
    if bad:
        raise SystemExit(f'player.background에 모르는 배경음: {bad} (고를 수 있는 것: {list(BACKGROUNDS)})')


def model_dir(cfg):
    return os.path.expanduser(cfg['engine']['model_dir'])

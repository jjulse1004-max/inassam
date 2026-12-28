---
name: audiobook-maker
description: 논문·보고서·책·직접 쓴 글 같은 긴 글(텍스트가 든 PDF, .txt·.md 텍스트)을 장별 낭독 MP3 오디오북으로 만들고, 장마다 사전 질문·핵심 요약·떠올려 보기 퀴즈(학습 장치)와 문장 자막이 붙은 듣기 페이지(플레이어: 장 사이 끊김 없는 이어 재생, 기기 사이 이어 듣기, 멈춤 예약, 밤 기록과 잠든 곳 찾기)로 묶는다. 숫자·영문은 소리 나는 한글로 푼 낭독 대본으로 읽는다. 처음 쓸 때 인터뷰로 낭독 모델·목소리·속도·거를 내용·학습 장치·배경음·결과 받는 방법을 맞춘다. 낭독 모델은 Supertonic 3·2(CPU로도 빠름)와 Qwen3-TTS(GPU 권장, 한국어 목소리 포함)에서 고르고, 목소리는 맛보기를 들어 보고 고른다. "오디오북 만들어 줘", "논문 읽어 줘", "이 PDF 낭독 파일로", "책을 들으면서 공부하게" 같은 요청에 쓴다. Turns papers, reports, books and other long texts into chapter-by-chapter narrated audiobooks with study prompts and a caption player.
---

# 오디오북 만들기 스킬

글을 **장별 낭독 MP3 → (선택) 학습 장치 음성 → 듣기 페이지**로 만든다. 모든 일은 `scripts/nangdok.py` 한 도구로 한다.

```
S=<이 스킬 폴더>/scripts
python3 $S/nangdok.py --work <작업폴더> <명령> ...
```
작업폴더에 설정(`낭독설정.json`), 목록(`library.json`), 글마다 원고·음성·자막(`papers/<id>/`), 플레이어(`player/`)가 쌓인다.
**작업폴더는 세션이 바뀌어도 남는 곳에 둔다** (클라우드 에이전트라면 영구 저장 폴더. 모르면 사용자에게 묻는다). 모델 폴더는 새 환경마다 다시 받아도 된다.

## 어느 에이전트에서든
이 스킬은 특정 에이전트의 기능에 기대지 않는다. 셸에서 파이썬을 돌릴 수 있으면 된다.
- 스킬을 자동으로 불러오는 기능이 없어도 된다. 사용자가 부탁할 때 이 파일을 읽고 따른다. 위의 `S`는 이 `SKILL.md`가 있는 폴더의 `scripts`다.
- 처음: `python3 -m pip install -r <이 폴더>/requirements.txt`(numpy, onnxruntime), 그다음 `check`. 셸이 없거나 인터넷에서 파일을 받을 수 없으면 이 스킬을 돌릴 수 없다고 사용자에게 말한다.
- 설치·내려받기에 승인이 필요한 환경이면, 받기 전에 무엇을 어디서 얼마나 받는지(PyPI의 numpy·onnxruntime, Hugging Face의 모델 약 380MB) 말하고 승인을 받는다.
- 스킬 폴더와 작업폴더의 위치를 에이전트의 메모나 기억에 적어 두면 다음 세션에서 다시 받지 않아도 된다.
- 낭독이 오래 걸리는데 한 번에 돌릴 수 있는 시간이 짧은 환경이면 `narrate --chapters 1,2`처럼 나눠 돌린다. 중간에 끊겨도 다시 실행하면 남은 장부터 한다.
- 사용자에게 파일을 보여 줄 방법은 에이전트마다 다르다. 맛보기 페이지나 듣기 페이지를 올릴 곳이 없으면 MP3를 첨부하거나 `player/` 폴더를 zip으로 건넨다(`references/delivery.md`).

## 0. 처음 쓸 때: 인터뷰로 설정 만들기
작업폴더에 `낭독설정.json`이 없으면 낭독 전에 인터뷰를 한다. 질문, 기본값, 설정 키는 `references/interview.md`에 있다.
- 세 번에 나눠 묻는다: ① 낭독 모델·목소리·속도 ② 거를 내용·장 나누기·학습 장치 ③ 결과 받는 방법·플레이어.
  매번 기본값을 함께 보여 주고 "기본대로"라고 하면 그대로 쓴다.
- **목소리는 반드시 들어 보고 고르게 한다.** 고를 만한 모델마다 `setup-model` 뒤 `samples --engine <모델>`을 돌리면 같은 문장을 모든 목소리로 읽은 MP3와 고르는 페이지 `samples/index.html`이 생긴다. 이 페이지(또는 MP3)를 보여 주고 이름을 고르게 한다.
- 모델 선택지와 라이선스·네트워크·비용은 `references/models.md`를 보고 사실대로 말한다. 모르는 것은 모른다고 한다.
- 답을 `낭독설정.json`으로 저장하고(빠진 키는 기본값), 한 줄 요약으로 확인받는다. 나중에 "설정 바꿔 줘"라고 하면 그 부분만 다시 묻는다.
- 사용자의 이름·계정·폴더 id 같은 개인 정보는 설정에 넣지 않는다.
- 인터뷰 끝에 저작권을 한 번 짧게 알린다: 혼자 듣는 낭독 파일은 사적이용 복제(저작권법 제30조)로 볼 수 있지만, 링크로 남에게 들려주면 전송(공중송신)이라 저작권자의 허락이나 다른 근거가 필요하다. 근거와 지킬 것은 `references/copyright.md`.

## 1. 준비물 확인
```
python3 $S/nangdok.py check          # 파이썬 패키지, ffmpeg, pdftotext, 모델, (Qwen3-TTS면) GPU
python3 $S/nangdok.py setup-model    # 모델 내려받기 (Supertonic 3 약 380MB, 2 약 250MB, Qwen3-TTS 0.6B 약 2.4GB)
python3 $S/nangdok.py samples [--engine qwen3-tts] [--voices sohee,ryan]   # 목소리 맛보기 + 고르는 페이지
```
- 빠진 파이썬 패키지는 check가 알려 주는 대로 설치한다 (Supertonic: `numpy onnxruntime`, Qwen3-TTS: `qwen-tts soundfile`, PyTorch 포함 수 GB). ffmpeg·pdftotext(poppler-utils)가 없으면 사용자에게 설치가 필요하다고 알린다.
- 모델은 `huggingface.co`와 큰 파일 서버 `*.hf.co`(예: `us.aws.cdn.hf.co`)에서 받는다. Qwen3-TTS 패키지는 PyPI에서 받는다. 막히면(403 등) 막힌 호스트 이름을 그대로 알리고 허용을 부탁한다. 다른 사이트·사본·미러로 돌아가지 않는다.

## 2. 글 준비 (낭독 전에 꼭 확인)
```
python3 $S/nangdok.py prepare 논문.pdf --id kim2023-agency --title "김OO(2023), 「제목」, 『학술지』 12(3)" --short "김OO(2023) 짧은 제목" --year 2023
```
- PDF에서 본문을 뽑고, 설정대로 머리말·쪽번호·각주·표 칸·참고문헌·영문 초록·앞쪽 학술지 정보를 빼고, 'Ⅰ.', '1장' 같은 장 제목에서 나눈다. 0번은 첫 장 앞(제목·요약).
- 결과(장 목록, 글자 수, 예상 길이, 뺀 부분, 첫 문장)를 사용자에게 짧게 보여 주고 확인받는다. 긴 글은 낭독 시간이 오래 걸린다고 미리 말한다.
- 장이 이상하게 나뉘면 `--pattern '정규식'`으로 다시 하거나, `papers/<id>/chapters/NN.txt`를 직접 고친다(첫 줄이 장 제목). 0번에 저자 소속·학술지명 같은 군더더기가 남으면 지워도 된다.
- 제목·저자·연도는 PDF 첫 쪽에서 확인한 대로 쓴다. 짐작해서 채우지 않는다.
- 텍스트(.txt, .md, UTF-8)도 같은 명령으로 받는다. 책이나 직접 쓴 글은 "1장", "제1장", "1.", "Ⅰ." 같은 장 제목 줄에서 나뉘고, 맞지 않으면 `--pattern`을 쓴다. 워드·한글 파일은 먼저 텍스트로 바꾼다. 글자 정보가 없는 스캔 PDF(쪽 이미지)는 본문이 나오지 않으니, 텍스트로 옮긴 뒤 받는다.

## 3. 낭독 대본 (설정 reading.script가 true이고 한국어 글일 때)
숫자·영문 약어·기호·로마 숫자가 든 문장은 목소리에 줄 대본을 따로 쓴다. 화면 자막은 원문 표기 그대로다. 자세한 것은 `references/reading-script.md`.
```
python3 $S/nangdok.py reading --id kim2023-agency          # 빈 칸 만들기 (학습 장치를 쓰면 study.json을 다 쓴 뒤에 한 번 더)
python3 $S/nangdok.py reading --id kim2023-agency --check  # 빈 칸·남은 숫자·흔한 실수 검사
```
- `papers/<id>/reading.json`의 빈 칸을 `references/korean-tts-script/references/reading-rules.md` 규칙대로 **문장마다 문맥을 보고** 채운다. 일괄 치환 금지. 내용·어순·말투는 그대로 둔다. 발음이 불확실한 고유명사는 사용자에게 "확인 필요"로 알린다.
- 빈 칸이 남아 있으면 `narrate`와 `study-audio`가 멈추고 알려 준다. 대본 없이 읽으려면 `--no-script`.

## 4. 낭독
```
python3 $S/nangdok.py narrate --id kim2023-agency            # 모든 장 (이미 만든 장은 건너뜀)
python3 $S/nangdok.py narrate --id kim2023-agency --chapters 1,2
```
- 장마다 `audio/NN.mp3`와 자막 `captions/NN.json`(문장별 시작 시각)을 만든다. 시각은 실제로 이어 붙인 길이로 계산해 정확하다.
- Supertonic은 문장을 여러 프로세스에 나눠 동시에 합성한다(`engine.jobs`, 0 = 자동, 최대 4).
- 속도 참고(이 스킬을 만든 4코어 클라우드 CPU 기준): Supertonic 3은 동시 낭독으로 낭독 1분에 약 6초(한 프로세스면 11~16초), 논문 한 편이나 책 몇 장(1~2시간 분량)에 10~15분. Qwen3-TTS는 CPU에서 낭독 1분에 3분 넘게 걸려 GPU가 없으면 권하지 않는다. 오래 걸리면 백그라운드로 돌리고, 끝나면 알린다.
- 중간에 끊겨도 다시 실행하면 남은 장부터 이어 한다.

## 5. 학습 장치 (설정 study.enabled가 true일 때)
1. 장마다(0번 제목·요약 제외) 사전 질문, 핵심 요약, 퀴즈를 **그 장 원고만 보고** 써서 `papers/<id>/study.json`에 저장한다. 형식과 쓰는 법은 `references/study-guide.md`.
2. `python3 $S/nangdok.py check-study --id <id>` — 개수와, 퀴즈 근거(evidence)가 원고에 글자 그대로 있는지 검사한다. 통과할 때까지 고친다.
3. 낭독 대본을 쓰면 `reading --id <id>`를 다시 돌려 학습 장치 문장의 빈 칸도 채운다.
4. `python3 $S/nangdok.py study-audio --id <id>` — 장 앞 질문 음성(`NN_pre.mp3`), 장 뒤 요약·퀴즈 음성(`NN_post.mp3`)과 자막.

## 6. 결과 전달 (설정 delivery)
```
python3 $S/nangdok.py build-player                 # 모든 글 → <작업폴더>/player/
python3 $S/nangdok.py build-player --include a,b  # 일부만 (용량 나누기)
python3 $S/nangdok.py status
```
- 플레이어: 한 화면 구성(읽는 글 + 아래 재생 창, 단추 넷: 목차·멈춤 예약·속도·더보기), 연도순(또는 추가순) 플레이리스트, 장과 장을 미리 이어 붙인 끊김 없는 재생(스크립트가 잠시 멈춰도 다음 장으로. 휴대폰 화면을 끈 상태는 시험 못 함), 이어 듣기, 멈춤 예약(정한 시간만큼·정한 장까지, 끝에 소리가 서서히 작아짐), 밤 기록과 잠든 곳 찾기, 배속, 15초 이동, 잠금 화면 조작, 학습 장치 켜기/끄기, 실제 녹음 배경음 5종, 장 알림음, 문장 자막(누르면 그 문장부터 재생, 퀴즈 정답은 들리기 전까지 흐리게), 전체화면, 재생 창 접기.
- **Claude 페이지(아티팩트)로 올릴 때는 처음 올릴 때 db와 user 기능을 선언한다.** 그러면 같은 계정의 휴대폰과 컴퓨터 사이에서 이어 듣기와 밤 기록이 이어진다. 선언이 없거나 다른 곳이면 그 브라우저에만 기억하고 나머지는 그대로 된다.
- 전달 방법별 할 일, Claude 페이지 크기 제한(버전 하나 모두 256MiB, 파일 하나 32MiB), 새 글을 같은 페이지에 더하는 법, 파일로 바로 열 때의 차이는 `references/delivery.md`.
- 전달할 때 뺀 부분(참고문헌, 표 칸 등)과 걸린 시간을 한두 줄로 알린다.

## 지킬 것
- 원고에 없는 내용을 지어내지 않는다. 학습 장치도 그 장 원고에서만 만든다.
- 사용자가 따로 말하지 않으면 결과를 공개 게시하거나 남에게 보내지 않는다. 페이지는 본인만 보는 상태로 만든다.
- 저작권: 낭독 파일은 기본으로 사용자 혼자 듣는 용도로 만든다. 사용자가 공유·게시를 말하면 `references/copyright.md`의 "한눈에 보기"를 먼저 알리고, 그 글의 라이선스(CC 표시, 학술지 저작권 정책, 출판사 허락)를 함께 확인하자고 한다. 허용 여부를 대신 단정하지 않는다. 번역해서 낭독한 것은 2차적저작물이라 공유에 번역 허락도 필요하다.
- 모델 라이선스(OpenRAIL-M): 공유하는 결과에는 AI 낭독 모델로 만든 음성이라는 문구를 남기고(플레이어의 "안내와 출처"를 지우지 않음), 실존 인물 목소리 흉내는 하지 않는다. 처음 설정할 때 한 번 알린다.
- 실패하면 막힌 단계와 오류를 그대로 알리고, 다른 우회로를 찾지 않는다.

## 출처
- 낭독 대본 규칙과 검사기(`references/korean-tts-script/`)는 ko9ma7/korean-tts-skill(MIT, https://github.com/ko9ma7/korean-tts-skill)에서 가져왔다.
- 배경음은 Freesound의 CC0 녹음이다(녹음자와 번호는 `references/copyright.md`, 플레이어 "안내와 출처").
- 성균관대학교 국어국문학과 노대원 교수님의 글숨(https://daewonnoh.github.io/geulsum/ , 글숨 Web https://daewonnoh.github.io/geulsum/web/ , 저장소 https://github.com/daewonnoh/geulsum)을 참고해 만든 스킬이다. 사용자에게 이 스킬을 소개하거나 결과를 공유할 때 이 출처를 함께 밝힌다.

## 파일
- `scripts/nangdok.py` 명령 도구 · `nd_text.py` 본문 뽑기·거르기·장 나누기 · `nd_audio.py` 낭독 엔진(Supertonic, Qwen3-TTS, command)·이어 붙이기 · `nd_config.py` 설정 기본값과 검사 · `supertonic_helper.py` Supertone 공식 예제 코드(MIT)
- `assets/player.tpl.html` 플레이어 틀 · `assets/bg-rain|fire|stream|birds|cafe.mp3` 배경음(Freesound CC0 녹음, 60초 반복용) · `chime.mp3` 알림음(코드로 만든 소리, 22.05kHz 32k)
- `config.example.json` 설정 예시(모든 키와 기본값)
- `LICENSE` 이 스킬의 코드와 문서는 MIT. 모델, `supertonic_helper.py`, `references/korean-tts-script/`, 배경음은 각자의 라이선스(`references/copyright.md`)
- `references/` interview.md, models.md, study-guide.md, reading-script.md(낭독 대본), delivery.md, copyright.md(저작권과 라이선스), agents.md(에이전트별 설치), korean-tts-script/(읽기 규칙과 검사기, MIT)

# 에이전트별 설치와 실행

이 스킬은 Agent Skills 형식(폴더 안 `SKILL.md` + `scripts/` + `references/`)이다. 실행하려면 에이전트가 **파이썬과 ffmpeg를 돌리고, 처음 한 번 모델을 내려받을 수 있는 작업 환경**이 있어야 한다. 설치 뒤 첫 일로 `python3 scripts/nangdok.py check`를 돌려 보면 된다.

조사 날짜 2026-12-19~20, 뮤즈와 피클은 2026-12-28에 다시 확인했다. [공식]은 회사 문서·도움말, [보도]는 언론, [커뮤니티]는 블로그·포럼·마켓 글이다. "추정"이라고 쓴 것은 문서로 확인하지 못한 판단이다.

## 어느 에이전트든: 사용자가 붙여 넣을 부탁 문구
코드를 돌릴 수 있는 에이전트라면 저장소 주소와 이 문구만으로 설치를 맡길 수 있게 만들었다. 저장소 맨 위의 `AGENTS.md`가 에이전트용 설치 순서다.
```
이 GitHub 저장소의 오디오북 만들기 스킬을 설치해 줘: https://github.com/pblsketch/audiobook-maker
저장소의 AGENTS.md를 먼저 읽고 그 순서대로 해 줘. 설치나 내려받기에 내 승인이 필요하면 무엇을 왜 받는지 말하고 물어봐 줘.
```
에이전트가 GitHub에서 파일을 받을 수 없으면 사용자가 zip을 건네고 "풀어서 audiobook-maker/SKILL.md를 읽고 그대로 해 줘. 먼저 check를 돌려 줘"라고 부탁한다.

이 스킬은 Claude Duet의 클라우드 작업 환경(리눅스)에서 만들고 시험했다. 아래 다른 에이전트에서는 직접 돌려 보지 못했다.

## 한눈에
| 에이전트 | 스킬 올리기 | 코드 실행 | 이 스킬 쓰는 법 |
|---|---|---|---|
| Claude (claude.ai, 앱, Duet) | zip 업로드 [공식] | 코드 실행 켜면 됨 [공식] | zip 올리고 "이 글 오디오북으로 만들어 줘" |
| Claude Code | 폴더 복사 [공식] | 됨 | 폴더를 `~/.claude/skills/`에 |
| OpenAI dots | ChatGPT Skills 업로드는 Business·Enterprise·Edu 등만 [공식]. dot이 그 스킬을 쓰는지는 문서 없음 | dot마다 자기 클라우드 컴퓨터, 명령(셸) 실행과 네트워크 설정 있음 [공식] | 추정: zip을 대화에 첨부하고 "풀어서 SKILL.md대로 해 줘" |
| Meta Muse | 공식 도움말은 "스킬은 Meta가 만든 것" [공식]. 사용자들이 `~/workspace/custom-skills/`에 스킬 폴더를 넣어 쓴다는 글이 여럿 있음 [커뮤니티] | Muse마다 클라우드 가상 컴퓨터 [공식], 그 안에서 코드 실행·설치 가능 [보도] | 추정: 부탁 문구로 맡김. 인터넷 접속은 Muse의 승인 장치를 거침 |
| Muse Code (Meta 개발자용) | 작업 폴더의 스킬을 읽음 [공식] | 됨 | 폴더를 작업 공간 스킬 폴더에 |
| Pickle | 스킬·플러그인 가져오기 문서 없음 | 공식 소개는 웹사이트 조작, 전화, 앱 연결뿐 [공식]. 코드 실행을 다룬 공식 문서는 찾지 못함 | 부탁 문구로 맡겨 봄. Pickle에서도 된다는 이야기가 있음(직접 확인 못 함). 막히면 다른 곳에서 만든 MP3·페이지 링크를 건넴 |

## Claude (claude.ai, Claude 앱)
- 사이드바 **Plugins**(또는 claude.ai/plugins) → **Add** → **Upload plugin** → `audiobook-maker.zip`. 사이드바에 Customize가 보이면 Customize → Skills → + → Create skill → Upload a skill.
- 코드 실행: Settings → Capabilities → "Code execution and file creation"(새 화면에서는 "Create and edit files"). Enterprise는 관리자가 코드 실행과 Skills를 켜야 한다.
- zip 안 폴더 이름(`audiobook-maker`)과 SKILL.md의 name이 같아야 올라간다.
- 코드 실행 환경에서 `huggingface.co`, `*.hf.co` 접속이 허용돼야 모델을 받는다.
- 출처 [공식]: https://support.claude.com/en/articles/12512180-use-skills-in-claude

## Claude Duet
- 비교 글에 "Claude 계정의 메모리, 스킬, 연결된 앱을 이어받는다"고 적혀 있다 [커뮤니티]. 이 스킬은 Duet의 클라우드 작업 환경에서 만들고 시험했다.
- 작업폴더는 세션이 바뀌어도 남는 프로젝트 폴더에 두라고 말해 둔다.

## Claude Code
- `~/.claude/skills/audiobook-maker/`(개인) 또는 프로젝트의 `.claude/skills/audiobook-maker/`에 폴더째 둔다.

## OpenAI dots
- dot은 클라우드에 자기 컴퓨터와 브라우저가 있다: "Your dot lives in the cloud and has its own computer and browser." 자기 파일과 소프트웨어도 있다 [공식, https://learn.chatgpt.com/docs/dots/computers-and-apps].
- 같은 문서: "Local skills require a connected computer." 계정에 설치·켜 둔 플러그인은 dot도 쓸 수 있다 [공식].
- 보안 문서에 명령(코드·셸)의 인터넷 접속을 켜고 끄는 설정이 있다 [공식, https://learn.chatgpt.com/codex/enterprise/dots-security]. 개인 요금제의 기본값은 확인하지 못했다.
- ChatGPT 자체는 스킬 폴더(SKILL.md + scripts)를 받는다. 사이드바 Plugins → Skills → Add → "Upload from your computer". 도움말은 Business, Enterprise, Healthcare, Edu 사용자 대상이라고 적었다 [공식, OpenAI 도움말 "Skills in ChatGPT"]. 형식 설명: https://learn.chatgpt.com/docs/build-skills
- 확인 못 한 것: Plus·Pro에서 스킬 업로드가 되는지, 업로드한 스킬을 클라우드 dot이 쓰는지, dot 컴퓨터에서 pip·ffmpeg·Hugging Face 내려받기가 되는지(직접 써 본 글을 찾지 못함).
- 커뮤니티 글들은 대개 스킬 내용을 dot에게 붙여 넣거나 링크를 주라고 안내한다 (creatorskills.co, GitHub의 dot-skills 저장소).

## Meta Muse
- 공식 도움말: "Skills are developed by Meta and are already part of Muse." "you don't need to install them separately." 사용자가 스킬을 올리는 방법은 적혀 있지 않다 [공식, https://www.meta.com/en-gb/help/artificial-intelligence/2797651547267109].
- Muse는 전용 가상 머신(Muse Secure VM)에서 일하고, 인터넷 접속은 Muse의 승인 장치(Sentinel)를 거친다 [공식, Meta 발표문 https://about.fb.com/news/2026/09/introducing-muse].
- Meta 관계자가 사용자가 소프트웨어를 설치하고 코드를 쓸 수 있는 Ubuntu 환경이라고 말했다 [보도, The Decoder]. 파일을 올리거나 만들게 할 수 있고, 만든 파일은 Library에 저장된다 [공식 도움말].
- 커뮤니티 시험: SKILL.md를 대화에 붙여 넣으면 그 대화에서는 따랐다고 한다(영구 설치는 아님) [커뮤니티, aiagentslibrary.com].
- 2026-12-07 Meta 발표: "Every Muse gets its own virtual computer in the cloud, like a laptop that's just for you." EU에서도 iOS, Android, muse.ai로 출시 [공식, https://about.fb.com/news/2026/12/meet-muse-your-personal-ai-agent-now-in-the-eu/].
- 사용자 스킬 폴더: GitHub의 여러 공개 저장소가 Muse 작업 공간의 `~/workspace/custom-skills/`에 스킬 폴더(`SKILL.md`와 `skill.yaml`)를 넣으면 Muse가 찾아 쓴다고 안내한다(예: https://github.com/mossen/muse-skills ). 한 저장소는 Muse용 `SKILL.md`에서 맨 위 설정 줄(frontmatter)을 빼고 `skill.yaml`에 이름과 설명을 따로 둔다고 적었다(https://github.com/sagarwaal/codeintel/pull/3 ). Meta 공식 문서에서는 이 폴더와 형식을 찾지 못했다 [커뮤니티]. 그래서 이 저장소에는 `skill.yaml`을 넣지 않았다. Muse에게 설치를 맡기면 Muse가 자기 환경의 방식대로 두게 한다.
- 확인 못 한 것: 약 400MB 모델 내려받기가 승인 장치를 통과하는지, pip 설치에 매번 승인이 필요한지, 한국에서 쓸 수 있는지(공식 발표는 미국과 EU).
- Muse Code(개발자용 터미널 에이전트)는 작업 공간의 skills를 읽는다 [공식, https://dev.meta.ai/docs/muse-code].

## Pickle
- Pickle(Pickle, Inc., 앱 "Pickle: Raise your AI")은 친구의 Pickle과 대화하고, 전화를 걸고, 클라우드 브라우저로 웹 일을 하는 개인 에이전트다 [커뮤니티·보도, 앱스토어 소개·나무위키 등].
- App Store 소개(2026-12-28 확인): 웹 일은 "calling the business, navigating websites, filling out forms, and completing checkout", 전화는 "Pickle calls customer service lines, phone-only reservations, and billing departments on your behalf", 연결 앱은 Gmail, Google Calendar, Amazon 등이다. 파일, 컴퓨터, 코드 실행, 스킬에 대한 말은 없다 [공식, https://apps.apple.com/us/app/pickle-raise-your-ai/id6795790129]. pickle.com 첫 화면에도 기능 목록이 없다.
- 스킬·플러그인·지시문 가져오기, 파이썬 실행을 다룬 문서는 찾지 못했다. Pickle 도움말 페이지는 내용을 읽을 수 없었다.
- 파일·사진을 주고받는 보관함은 있다고 한다 [커뮤니티].
- Pickle에서도 이 스킬이 된다는 이야기를 스킬 만든 사람이 들었다(2026-12-28). 누가 어떻게 확인했는지와 이 저장소에서의 직접 시험은 아직 없다. 그래서 다른 에이전트와 같이 부탁 문구로 설치를 맡겨 보도록 안내한다.
- 코드 실행이나 모델 내려받기에서 막히면, 코드를 돌릴 수 있는 다른 곳에서 만든 듣기 페이지 링크나 MP3를 Pickle에게 건네 쓴다.

## 공통 팁
- 코드를 못 돌리는 에이전트라면, 낭독은 코드를 돌릴 수 있는 곳(Claude, 내 컴퓨터의 Claude Code 등)에서 하고 결과 페이지·파일만 그 에이전트에서 쓰는 편이 낫다.

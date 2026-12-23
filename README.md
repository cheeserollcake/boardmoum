# 보드게임 모음

- `index.html` 홈페이지. 새 게임은 `GAMES` 목록에 한 줄 추가합니다.
- `common/` 모든 페이지가 함께 쓰는 디자인, 설정, 비밀번호 확인.
- 디자인은 설정에서 글래스모피즘과 클레이 중에 고릅니다. 새 게임 페이지는 `common/app.js`를 먼저, `common/style.css`를 다음에 불러오고, 색은 `style.css` 맨 위의 이름(`--bg`, `--surf`, `--pri` 등)으로만 쓰면 두 디자인이 모두 적용됩니다.
- 글씨체는 모든 페이지에서 프리텐다드를 씁니다. 글꼴 파일은 `common/fonts/`에 들어 있어 외부에서 불러오지 않습니다(SIL OFL 라이선스, `LICENSE.txt` 함께 보관).
- `mosaic/` 모자이크 게임. 비밀코드는 `mosaic/words.js`에서 단계별로 추가합니다.
- `justone/` `telestration/` `codenames/` `soclover/` `chameleon/` `fakeartist/` 새 게임들. 모두 `common/room.js` 뼈대를 씁니다.
- 나머지 34개(노땡스, 플립7, 루미큐브, 스플랜더 등)는 폴더마다 `game.js` 하나이며 `common/kit.js`(카드·주사위·차례 도구)를 함께 씁니다.
- `common/art.js` 홈페이지 버튼 그림입니다. 게임 목록은 `index.html`의 `GAMES`에 있습니다.
- 낱말과 주제는 `eraser/words.js`, `jinxo/topics.js`, `grabmic/words.js`에서 자유롭게 더하거나 뺄 수 있습니다.
- `common/room.js` 방·코드·QR·순서·시간·태블릿 한 대로 하기·화면 나누기 연습을 맡습니다. 새 게임은 `game.js`에 규칙과 화면만 쓰면 됩니다(파일 맨 위 설명 참고).
- 게임 규칙은 새로 구현했고, 다른 사이트의 코드나 그림은 쓰지 않았습니다.
- `vendor/` 외부 라이브러리(mqtt.js, qrcode-generator).

## 모자이크 규칙

- 스케치북은 항상 6칸을 모두 그립니다. 7명보다 적으면 한 바퀴를 넘게 돌고, 맞힐 사람에게 도중에 오면 그리지 않고 넘깁니다(`game.js`의 `route`).
- 맞힌 점수는 맞힌 사람 이름으로 쌓이고, 하단에 모두의 합계가 나옵니다.
- 그림을 다 그리면 순서 1번부터 한 명씩 맞힙니다. 모두의 화면에 같은 그림이 나오고, 맞힐 사람 화면에만 답 쓰는 칸이 나옵니다.
- 오답이면 정답자가 인정 투표를 요청할 수 있습니다. 정답자를 뺀 나머지가 한 표씩 투표하고, 모두 투표하면 표 수만 공개합니다. 인정이 더 많아야 1점입니다.

## 새 게임을 만들 때 지킬 것

- 모든 게임에 혼자서 방식을 익힐 수 있는 연습(테스트) 모드를 넣습니다. 여럿이 하는 게임도 마찬가지입니다.
- 여럿이 하는 게임의 연습 모드에는 화면을 사람 수만큼 나눠 모든 화면을 한 사람이 조작하는 방식을 넣습니다(모자이크의 `splitScreen` 참고).
- 모자이크의 연습 모드: `mosaic/game.js`의 "연습 모드" 부분, 가상 친구 그림은 `mosaic/samples.js`.

## 올리기

고칠 때마다 `index.html`과 `mosaic/index.html`의 `?v=` 값, `common/app.js`의 `VERSION`을 같은 새 값으로 바꿉니다. 그래야 브라우저가 예전 파일을 섞어 쓰지 않습니다.

웹 주소(HTTPS)에 올려서 사용합니다. GitHub Pages면 별도 서버가 필요 없습니다.
방 연결은 공개 MQTT 중계 서버를 거치며, 주소는 `common/net.js`의 `BROKERS`에 있습니다.

## 아이콘

`common/icons/`와 `favicon.ico`, `manifest.webmanifest`. 새 게임 페이지도 `mosaic/index.html` 위쪽의 아이콘 4줄을 그대로 넣습니다.

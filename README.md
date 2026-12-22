# 보드게임 모음

- `index.html` 홈페이지. 새 게임은 `GAMES` 목록에 한 줄 추가합니다.
- `common/` 모든 페이지가 함께 쓰는 디자인, 설정, 비밀번호 확인.
- `mosaic/` 모자이크 게임. 비밀코드는 `mosaic/words.js`에서 추가합니다.
- `vendor/` 외부 라이브러리(mqtt.js, qrcode-generator).

## 새 게임을 만들 때 지킬 것

- 모든 게임에 혼자서 방식을 익힐 수 있는 연습(테스트) 모드를 넣습니다. 여럿이 하는 게임도 마찬가지입니다.
- 모자이크의 연습 모드: `mosaic/game.js`의 "연습 모드" 부분, 가상 친구 그림은 `mosaic/samples.js`.

## 올리기

웹 주소(HTTPS)에 올려서 사용합니다. GitHub Pages면 별도 서버가 필요 없습니다.
방 연결은 공개 MQTT 중계 서버를 거치며, 주소는 `mosaic/net.js`의 `BROKERS`에 있습니다.

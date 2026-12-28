/* 플레이 보조: 위쪽 '도움' 단추로 켜고 끔(기기마다 따로). 켜면 판 아래 한 줄에 추천과 전략을 보여 주고, 추천한 카드나 단추를 노랗게 표시
   HELP.make(G, id, i, mem)  방장 기기에서 그 사람에게 줄 추천을 셈 → { a 추천 행동, t 말 }
   HELP.show(app, V, key)    화면에 표시
   T: 게임마다 전략 한마디들. '단계:말'이면 그 단계에서만. S: 추천 행동을 말로. 값이 0이면 추천하지 않음(답을 알려 주는 셈이 되는 놀이) */
const HELP = (() => {
  const on = () => BG.load('bg.help', false), one = (L, k) => L[Math.abs(k) % L.length];
  const T = {
    chameleon: ['clue:비밀 낱말을 아는 사람만 고개를 끄덕일 만큼만 써요. 너무 쉬우면 카멜레온이 알아채요.', 'clue:카멜레온이라면 앞사람들의 힌트가 함께 가리키는 낱말을 찾아봐요.', 'vote:아무 낱말에나 어울리는 두루뭉술한 힌트가 수상해요.', 'guess:힌트들을 모두 만족하는 낱말이 하나 있을 거예요.'],
    codenames: ['clue:상대 팀 단어나 암살자와 헷갈릴 힌트는 피해요.', 'clue:두세 단어를 한꺼번에 묶을 수 있는 말을 찾아봐요.', 'guess:가장 자신 있는 것부터 골라요. 애매하면 멈추는 것도 방법이에요.'],
    eraser: ['write:처음에는 어려운 힌트를, 뒤에는 쉬운 힌트를 남기면 좋아요.', 'pass:가장 도움이 되는 힌트를 지우면 다음 사람이 어려워져요.', 'judge:뜻이 같으면 인정해 줘요.'],
    fakeartist: ['draw:너무 잘 그리면 가짜가 제목을 알아채요. 아는 사람만 알아볼 만큼만!', 'draw:가짜라면 이미 그려진 모양에 자연스럽게 이어 그려요.', 'vote:제목과 상관없는 데에 그은 사람을 찾아봐요.', 'guess:그림 전체의 모양과 분류를 함께 떠올려요.'],
    grabmic: ['word:제목이나 후렴에 들어간 낱말부터 떠올려 봐요.', 'sing:낱말이 들어간 부분만 짧게 불러도 돼요.'],
    jinxo: ['write:다른 사람도 떠올릴 만한 흔한 답을 써야 맞춰져요.', 'write:줄을 완성할 수 있는 자리에 자신 있는 답을 놓아요.', 'check:뜻이 같은 답이 있는지 친구 판을 꼼꼼히 봐요.'],
    justone: ['clue:남들이 쓸 것 같은 힌트는 지워져요. 두 번째로 떠오른 말을 써 봐요.', 'guess:남은 힌트들이 함께 가리키는 것을 찾아요. 자신 없으면 넘겨도 돼요.'],
    mahe: ['합이 7을 넘으면 처음으로 돌아가요. 합이 4를 넘으면 조심!', '주사위를 많이 굴릴수록 곱하는 수가 커져요.', '다른 거북이 위에 올라타면 공짜로 움직일 수 있어요.'],
    mosaic: ['draw:칸이 만나는 곳이 어긋나지 않게 큰 모양부터 그려요.', 'draw:글자는 쓰지 말고, 가장 눈에 띄는 특징을 크게 그려요.', 'guess:여섯 칸을 하나로 이어 보고 전체 모양을 떠올려요.', 'ask:비슷한 뜻이면 투표로 인정받을 수 있어요.', 'vote:뜻이 같으면 너그럽게 인정해요.'],
    nothanks: ['이어지는 숫자는 가장 작은 수만 점수가 돼요. 이어지는 카드는 칩이 쌓일 때까지 기다려도 좋아요.', '칩이 떨어지면 카드를 받아야 해요. 칩을 두세 개는 남겨 둬요.', '큰 카드라도 칩이 많이 쌓이면 받을 만해요.'],
    owlsecret: ['write:다른 팀이 떠올리지 못할 힌트를 하나는 섞어요.', 'write:다른 팀이라면 가장 먼저 떠오르는 말을 써요.', 'guess:힌트 세 개를 모두 만족하는 말을 찾아요.'],
    schoolclue: ['카드를 못 보여 준 사람은 그 세 장이 모두 없다는 뜻이에요. 수첩에 표시해요.', '내 카드를 하나 섞어 물으면 나머지 두 장을 알아내기 쉬워요.', '누가·무엇을·어디에가 하나씩만 남았을 때 마지막 추리를 해요.'],
    soclover: ['write:두 낱말에 모두 어울리는 말을 찾아요. 카드를 돌리거나 바꿔서 쉬운 짝을 만들어요.', 'solve:힌트가 가장 뚜렷한 변부터 맞춰요.'],
    splendor: ['처음에는 1단계 카드로 보석 할인을 모아요.', '귀족 타일에 필요한 색을 먼저 확인해요.', '남이 노리는 카드는 찜해 둘 수 있어요. 황금 토큰도 받아요.'],
    starletter: ['1번 카드로 남의 카드를 짐작할 때는 아직 많이 안 나온 카드를 불러요.', '7번과 8번은 되도록 늦게까지 숨겨요.', '버려진 카드를 보면 남은 카드를 알 수 있어요.'],
    streamsmetro: ['작은 수는 앞쪽, 큰 수는 뒤쪽에. 15 근처는 가운데에 적어요.', '별은 끊어질 것 같은 자리에 쓰면 좋아요.', '이미 이어진 곳이 길수록 한 칸 더 잇는 점수가 커요.'],
    telestration: ['word:그리기 쉬운 것을 골라도 좋아요.', 'play:가장 눈에 띄는 특징을 크게 그려요.'],
    wavelength: ['clue:눈금의 자리에 딱 맞는 것을 떠올려요. 양 끝을 먼저 생각하고 그 사이를 재어 봐요.', 'dial:힌트가 양쪽 가운데 어디쯤일지 함께 이야기해요.'],
    decrypto: ['clue:우리 팀만 알아들을 힌트를 써요. 전에 쓴 힌트와 비슷하면 상대가 알아채요.', 'guess:상대의 지난 힌트를 번호마다 모아서 보면 낱말이 보여요.'],
    blitz: ['duel:상대 카드의 주제를 봐요. 내 카드가 아니에요!', 'flip:뒤집기 전에 모두의 문양을 한번 훑어봐요.', 'flip:번개로 이어진 두 문양도 잊지 마요.'],
    chickenchacha: ['꽁지를 뺏으려면 앞에 있는 닭의 바로 앞 그림을 찾아야 해요.', '남이 뒤집은 그림의 자리도 외워 둬요.'],
    citadels: ['pick:금이 필요하면 상인이나 왕, 지을 것이 많으면 건축가를 골라요.', 'pick:돈이 많을 때는 암살자와 도둑을 조심해요.', 'turn:여러 색의 건물을 모으면 보너스가 있어요.'],
    cockroach: ['give:상대가 이미 모은 벌레를 주면 위험하게 만들 수 있어요.', 'guess:그 벌레 카드가 몇 장 나왔는지 세어 봐요.', 'peek:보고 나서 참말로 넘길지 거짓말로 넘길지 정해요.'],
    crossing: ['남들과 겹치면 아무도 못 가져가요. 인기 없는 자리를 노려 봐요.', '같은 색을 모으면 점수가 커져요.'],
    dalmuti: ['play:카드가 많이 있는 숫자부터 묶어서 내요.', 'play:작은 숫자는 아꼈다가 차례를 되찾을 때 써요.', 'tax:쓸모없는 큰 숫자 한 장짜리를 주면 좋아요.'],
    deepsea: ['깊이 갈수록 보물이 크지만 산소가 빨리 줄어요.', '보물을 든 사람이 많으면 산소가 금방 떨어져요. 일찍 돌아서요.'],
    dominion: ['buy:처음에는 은화를 사서 돈을 늘려요.', 'buy:8원이 되면 속주를 사요.', 'act:행동을 더 주는 카드를 먼저 내요.'],
    fivesec: ['say:넓게 떠올리지 말고 우리 집이나 교실에 있는 것부터!', 'judge:주제에 맞으면 너그럽게 인정해요.'],
    flip7: ['play:12는 12장, 11은 11장. 큰 수일수록 같은 수가 나오기 쉬워요.', 'play:두 번째 기회 카드가 있으면 한 번 더 뽑아도 돼요.', 'aim:얼음은 점수가 높은 사람에게, 세 장 뽑기는 카드가 많은 사람에게.'],
    forsale: ['buy:돈은 팔기에서도 점수가 돼요. 초반에 너무 많이 쓰지 마요.', 'buy:집의 숫자 차이가 작으면 일찍 포기해도 좋아요.', 'sell:큰 수표와 작은 수표의 차이가 클 때 좋은 집을 내요.'],
    hanabi: ['버려도 되는 카드는 이미 놓인 숫자예요.', '지금 바로 놓을 수 있는 카드를 먼저 알려 줘요.', '5는 한 장뿐이에요. 버리지 않게 알려 줘요.'],
    lasvegas: ['상금이 큰 카지노에 주사위를 몰아 놓아요.', '개수가 같으면 둘 다 못 가져가요. 하나 차이로 앞서요.', '주사위를 조금씩 놓으면 나중에 고를 수 있어요.'],
    parade: ['낸 카드의 숫자만큼은 안전해요. 큰 숫자를 내면 덜 가져와요.', '한 색을 가장 많이 모으면 그 색은 장당 1점이에요.'],
    pit: ['가장 많은 종류를 정해서 모으고, 나머지는 빨리 바꿔요.', '장수가 같은 사람을 찾아 바로 바꿔요.'],
    raon: ['ㄱ은 돌리면 ㄴ, ㅏ는 돌리면 ㅓ ㅗ ㅜ가 돼요.', '받침을 붙이면 블록을 더 많이 쓸 수 있어요.', 'turn:가운데 낱말을 쪼개면 새 낱말을 만들 수 있어요.', 'free:많이 쓰는 두 글자 낱말부터 만들어 봐요.'],
    raonline: ['write:좋은 점수 카드가 앞쪽이면 ㄱ, 뒤쪽이면 ㅎ에 가까운 말을 골라요.', 'write:흔한 답은 겹치기 쉬워요. 펼쳐진 자음으로 시작하면 3점 더!', 'judge:주제에 분명히 안 맞는 말만 표시해요.'],
    rummikub: ['같은 색으로 이어지는 수와 같은 수의 다른 색을 함께 찾아봐요.', '바닥의 네 장짜리 묶음에서는 하나를 빌려 올 수 있어요.'],
    saboteur: ['광부라면 금 쪽으로 곧장 이어요. 막힌 길은 의심스러워요.', '방해꾼이라면 처음에는 광부인 척해요.', '지도 카드로 금의 자리를 먼저 확인해요.'],
    scout: ['side:이어지는 숫자가 많은 쪽을 골라요.', 'play:카드를 가져와 끼우면 더 긴 묶음을 만들 수 있어요.', 'play:장수가 많을수록 세요. 장수가 같으면 같은 숫자가 이어지는 숫자보다 세요.'],
    skull: ['내 더미를 먼저 뒤집어야 해요. 해골을 깔았다면 부르지 마요.', '남이 많이 부르게 해 놓고 해골로 막는 것도 방법이에요.'],
    skullking: ['bid:해적과 큰 검정 카드는 거의 이겨요. 그 수만큼 불러요.', 'play:부른 만큼 이겼다면 낮은 카드나 탈출을 내요.', 'play:부른 수를 못 채웠다면 센 카드로 먼저 시작해요.'],
    spacecrew: ['play:임무 카드를 가진 사람이 언제 낼 수 있을지 생각해요.', 'play:교신으로 내가 가진 가장 큰 카드를 알려 주면 도움이 돼요.', 'job:큰 숫자를 가진 색의 임무를 골라요.'],
    sweetspicy: ['play:맞는 카드가 없으면 조금만 큰 수를 불러요.', 'ask:내 손에 그 카드가 많다면 거짓말일지도 몰라요.'],
    themind: ['1 차이마다 1초쯤 기다린다고 생각하면 편해요.', '남은 카드가 많으면 서로 눈빛을 보며 천천히!'],
    tikitopple: ['내 비밀 카드의 토템을 위로, 남의 것 같은 토템은 아래로.', '너무 티 나게 올리면 상대가 떨어뜨려요.'],
    tichu: ['play:한 장짜리 낮은 카드부터 없애고, 센 카드는 차례를 되찾을 때 써요.', 'play:짝이 이기고 있으면 넘겨도 좋아요.', 'swap:짝에게는 좋은 카드, 상대에게는 낮은 한 장짜리를 줘요.', 'grand:용이나 봉황, A가 여러 장일 때만 불러요.'],
    trifacta: ['가운데 수는 바깥 두 수의 곱이에요. 1은 어디에나 이어져요.', '큰 수부터 써 버리면 나중에 편해요.'],
    semcalc: ['목표 수에서 거꾸로 생각하면 빨라요.', '10이 되는 짝을 먼저 묶어요.'],
    semcoaster: ['곱하기로 크게 만든 다음 더하고 빼서 맞춰요.', '한 번에 못 가면 가까운 수부터 만들어요.'],
    semcode1: ['칸이 가장 적게 남은 줄부터 맞춰요.'], semcode2: ['큰 조각부터 자리를 찾아요.'],
    semfrac: ['피자를 몇 조각으로 나눴는지(아래 수)부터 세어요.', '아래 수가 같으면 위 수가 클수록 커요.'],
    semfun: ['다섯씩 묶어서 세면 빨라요.', '10이 되는 짝: 1과 9, 2와 8, 3과 7, 4와 6, 5와 5.'],
    sempizza: ['내 피자에 없는 재료의 끝자리를 봐요. 1 치즈, 2 올리브, 3 파인애플, 4 버섯, 5 피망, 6 페퍼로니.', '끝자리 0은 냉장고예요. 필요한 재료를 골라 가져와요.'],
    semsled: ['속도를 큐브 수로 나눈 몫만큼 내려가요.', '큐브를 모아 두었다가 한꺼번에 속도를 올려요.'],
    semtennis: ['두 수를 더하고 빼서 네 칸 가운데 상대와 먼 곳으로 보내요.'],
  };
  const nm = (G, j) => G.players?.[j]?.name || '', w = s => `<b>${BG.esc(String(s))}</b>`;
  /* 추천을 말로. 없으면 기본 말 */
  const S = {
    chameleon: { clue: a => `이런 말은 어때요? ${w(a.t)}`, vote: (a, G) => `${w(G.players.find(p => p.id === a.who)?.name)} 님의 힌트가 조금 멀어 보여요`, guess: (a, G) => `힌트와 가장 가까운 낱말은 ${w(G.words[a.i])}`, seen: 0 },
    codenames: { clue: a => `이런 힌트는 어때요? ${w(a.t)} ${a.n}`, mark: (a, G) => `${w(G.words?.[a.i] || '표시한 단어')} 쪽이 가까워 보여요`, pick: () => '노란 단어가 가까워 보여요', stop: () => '여기서 멈추는 것도 좋아요', go: 0 },
    eraser: { write: 0, pass: a => `혹시… ${w(a.t)}?` }, fakeartist: 0, telestration: 0, grabmic: 0, wavelength: { clue: a => `이런 힌트는 어때요? ${w(a.t)}`, v: 0 },
    jinxo: { put: 0, join: () => '같은 답이 있어요. 노란 칸을 눌러 봐요', done: () => '더 맞출 답이 없어 보여요' }, justone: { clue: a => `이런 힌트는 어때요? ${w(a.t?.[0])}`, guess: a => a.t ? `혹시… ${w(a.t)}?` : '자신 없으면 넘겨도 돼요', pick: 0, show: 0, next: 0 },
    owlsecret: { write: a => `이런 힌트는 어때요? ${w(a.t0)}, ${w(a.t1)}`, guess: a => `힌트와 가까운 말: ${w(a.t)}`, judge: 0, roll: 0 }, decrypto: { clue: a => `이런 힌트는 어때요? ${w(a.a)}, ${w(a.b)}, ${w(a.c)}`, guess: a => `${w(a.c.join('-'))} 순서가 그럴듯해요`, seen: 0 },
    soclover: { write: a => `이런 힌트는 어때요? 위 ${w(a.t[0])}, 오른쪽 ${w(a.t[1])}`, put: () => '노란 카드를 노란 자리에 놓아 봐요', rot: () => '노란 카드를 돌려 봐요', check: () => '이대로 확인해도 좋아 보여요' },
    schoolclue: { go: () => '아직 모르는 장소로 가요', ask: () => '아직 모르는 사람과 물건을 물어봐요', show: () => '이미 보여 준 카드를 또 보여 주면 새어 나가지 않아요', end: 0, solve: () => '이제 답을 알 수 있어요! 마지막 추리를 해 봐요' },
    splendor: { take: () => '노란 토큰을 가져와요', buy: () => '노란 카드를 살 수 있어요', keep: () => '노란 카드를 찜해 둬요', toss: () => '노란 토큰을 돌려놓아요' },
    starletter: { play: () => '노란 카드를 내 봐요' }, streamsmetro: { put: a => `노란 칸(${w(a.k + 1)}번째)에 적어 봐요`, star: 0 },
    nothanks: { no: () => '칩을 내고 거절해요', take: () => '지금은 받는 게 좋아 보여요' }, mahe: { roll: () => '한 번 더 굴려도 괜찮아 보여요', go: () => '여기서 멈추는 게 안전해요' },
    blitz: { flip: 0, buzz: a => `첫소리 힌트: ${w(cho(a.w))}`, ok: 0 }, fivesec: { done: a => `첫소리 힌트: ${w((a.w || []).map(cho).join(', '))}`, go: 0, v: 0, swap: () => '어려우면 카드를 바꿔요', toss: () => '어려우면 다른 사람에게 넘겨요' },
    chickenchacha: { flip: () => '노란 그림을 뒤집어 봐요', ok: 0 }, citadels: { pick: () => '노란 직업이 지금 좋아 보여요', gold: () => '금을 가져와요', cards: () => '건물 카드를 뽑아요', build: () => '노란 건물을 지어요', end: () => '차례를 마쳐요', keep: () => '노란 카드를 가져요', tax: () => '세금을 걷어요' },
    cockroach: { give: (a, G) => `노란 카드를 ${w(nm(G, a.j))} 님에게 줘 봐요`, say: a => a.y ? '참말일 것 같아요' : '거짓말일 것 같아요', peek: () => '보고 나서 넘기는 게 좋아 보여요', on: (a, G) => `${w(nm(G, a.j))} 님에게 넘겨 봐요`, pay: () => '노란 카드를 내놓아요' },
    crossing: { pick: () => '노란 자리를 노려 봐요' }, dalmuti: { pick: 0, ok: 0, play: () => '노란 카드를 함께 내요', pass: () => '이번에는 넘겨요', back: () => '노란 카드를 줘요', rev: a => a.y ? '혁명을 외쳐 봐요' : '조용히 있는 게 좋아요' },
    deepsea: { go: a => a.up ? '이제 돌아가요!' : '아직은 더 내려가도 괜찮아요', take: () => '보물을 주워요', pass: () => '이번에는 그냥 지나가요', drop: () => '짐을 하나 내려놓아요' },
    dominion: { buy: () => '노란 카드를 사요', play: () => '노란 카드를 먼저 내요', pick: () => '노란 카드를 골라요', gain: () => '노란 카드를 가져와요', end: () => '더 살 것이 없어 보여요' },
    flip7: { hit: () => '한 장 더 뽑아도 괜찮아 보여요', stay: () => '여기서 멈추는 게 좋아 보여요', aim: (a, G) => `${w(nm(G, a.j))} 님에게 써요` }, forsale: { bid: a => `${w(a.n + '천 원')}까지는 불러 볼 만해요`, pass: () => '지금 포기하는 게 이득이에요', put: a => `${w(a.x + '번')} 집을 내 봐요` },
    hanabi: { hint: (a, G) => `${w(nm(G, a.j))} 님에게 ${w(a.f === 'n' ? '숫자' : '색')}{을} 알려 줘요`, play: a => `${w(a.k + 1 + '번째')} 카드를 놓아 봐요`, drop: a => `${w(a.k + 1 + '번째')} 카드를 버려요` },
    lasvegas: { put: a => `${w(a.v)} 주사위를 모두 놓아요` }, parade: { play: () => '노란 카드를 내요', pick: () => '노란 카드를 손에 남겨요' }, pit: { offer: () => '노란 종류를 내놓아 봐요', swap: (a, G) => `${w(nm(G, a.j))} 님과 바꿔 봐요`, bell: () => '다 모았어요! 종을 쳐요!' },
    raon: { mix: a => `만들 수 있는 낱말: ${a.W.map(x => w(x.w)).join(', ')}`, draw: () => '블록을 하나 가져와요', set: 0, put: a => `이 낱말은 어때요? ${w(a.w)}`, cho: a => `첫소리 힌트: ${w(cho(a.w))}`, bid: a => `${w(a.n)}까지 외쳐 볼 만해요`, add: a => `이 낱말은 어때요? ${w(a.w)}`, v: a => a.y ? '맞는 낱말이에요' : '사전에 없는 말이에요', topic: 0, judge: 0, fin: 0, no: 0 },
    raonline: { write: a => `이런 말은 어때요? ${w(a.w0)}`, judge: 0 }, rummikub: { play: () => '낼 수 있는 묶음이 있어요. 노란 타일을 살펴봐요', draw: () => '낼 것이 없으면 하나 가져와요' },
    saboteur: { path: () => '노란 길 카드를 놓아 봐요', map: () => '지도로 금을 확인해요', drop: () => '노란 카드를 버려요', tool: (a, G) => `노란 카드를 ${w(nm(G, a.j))} 님에게 써요`, rock: () => '무너뜨리기 카드를 써 봐요' },
    scout: { side: a => a.f ? '뒤집어 드는 쪽이 좋아요' : '이대로 드는 쪽이 좋아요', show: () => '노란 카드로 공연해요', scout: () => '한 장 스카우트해요' }, skull: { put: a => a.x ? '해골을 깔아 봐요' : '꽃을 깔아요', bid: a => `${w(a.n + '송이')}를 불러 봐요`, pass: () => '이번에는 포기해요', open: (a, G) => `${w(nm(G, a.j))} 님의 카드를 뒤집어 봐요`, lose: () => '노란 카드를 버려요' },
    skullking: { bid: a => `${w(a.n + '번')} 이길 것 같아요`, play: () => '노란 카드를 내요' }, spacecrew: { job: () => '노란 임무를 맡아요', play: () => '노란 카드를 내요', say: () => '노란 카드를 교신으로 알려요' }, sweetspicy: { play: a => `노란 카드를 내고 ${w(['고추', '와사비', '후추'][a.s] ? a.n : a.n)}{을} 불러 봐요`, ok: () => '믿어도 될 것 같아요', no: a => a.w === 'n' ? '숫자가 의심스러워요' : '향신료가 의심스러워요', draw: () => '한 장 뽑는 게 좋아 보여요' },
    themind: 0, tikitopple: { use: () => '노란 카드를 써 봐요' }, tichu: { grand: a => a.y ? '라지 티츄를 불러 볼 만해요' : '부르지 않는 게 좋아요', give: () => '노란 카드를 나눠 줘요', play: () => '노란 카드를 내요', pass: () => '이번에는 넘겨요', small: () => '스몰 티츄를 불러 볼 만해요', take: 0, dragon: (a, G) => `${w(nm(G, a.j))} 님에게 줘요` },
    trifacta: { put: () => '놓을 수 있는 카드가 있어요. 노란 카드를 살펴봐요', draw: () => '낼 것이 없으면 하나 뽑아요' },
    semcalc: 0, semcoaster: { make: a => `${w(a.E.slice(0, 1).map(() => '').join('') || '곱하기나 더하기')}로 시작해 봐요` }, semcode1: 0, semcode2: 0, semfrac: 0, semfun: 0, semtennis: { ans: () => '노란 공을 써 봐요', run: () => '노란 자리로 달려가요' }, semsled: { up: a => `큐브 ${w(a.n + '개')}로 속도를 올려요`, ev: () => '이벤트를 써 봐요', ans: 0 },
    sempizza: { ans: () => '노란 카드를 쓰면 좋은 칸에 가요', ice: () => '노란 재료를 골라요', odd: 0, move: () => '노란 칸으로 가요' }, lasvegas2: 0, mosaic: 0,
  };
  S.semcoaster = 0; S.sweetspicy.play = a => `노란 카드를 내고 ${w(a.n)}{이}라고 불러 봐요`;
  const cho = s => [...String(s || '')].map(c => { const k = c.charCodeAt(0) - 44032; return k >= 0 && k < 11172 ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(k / 588)] : c; }).join('');
  const josa = s => s.replace(/(.)(<\/b>)?\{(.)(.)?\}/g, (m, c, b = '', x) => { const k = c.charCodeAt(0) - 44032, n = '013678'.includes(c), bat = k >= 0 ? k % 28 > 0 : /\d/.test(c) ? n : false; return c + b + (x === '을' ? bat ? '을' : '를' : x === '이' ? bat ? '이' : '' : ''); });
  const SEED = { id: 'help', lv: 5, sk: 12 };
  function make(game, G, id, i, ids, M) {
    const key = game.key, br = window.BOT?.[key], P = game.hint || S[key]; let r = null; if (!P || !br) return null; B.as(SEED, 'help');
    try { const a = br.act(G, i, M, { id, g: game, ids }), f = a && P[a.do]; if (f) { const t = f(a, G, i); r = { a: JSON.stringify(a).length < 400 ? a : { do: a.do }, t: josa(t) }; } } catch { r = null; } return r;
  }
  /* 추천 행동에 해당하는 단추와 카드 찾기: 행동이 그대로 적힌 단추가 있으면 그것, 없으면 골라야 할 카드들 */
  const hit = (app, q, f) => [...app.querySelectorAll(q)].filter(e => !e.disabled && f(e)), JS = x => { try { return JSON.parse(x); } catch { return null; } };
  /* 자동으로 찾기 어려운 게임: (화면, 행동, V) → 표시할 것들 */
  const Q = {
    chameleon: (p, a) => a.do === 'vote' ? hit(p, '[data-v]', e => e.dataset.v === a.who) : a.do === 'guess' ? hit(p, '[data-g]', e => +e.dataset.g === a.i) : [],
    codenames: (p, a) => 'i' in a ? [...p.querySelectorAll('[data-i]')].filter(e => +e.dataset.i === a.i) : null,
    citadels: (p, a, V) => a.do === 'build' ? hit(p, '[data-a]', e => { const o = JS(e.dataset.a); return o?.do === 'build' && o.k === a.k; }).concat([...p.querySelectorAll('.tb-a [data-s]')].filter(e => { const o = JS(e.dataset.s); return o && Object.values(o).includes(a.k); })).slice(0, 1) : null,
    dominion: (p, a) => ['buy', 'gain'].includes(a.do) ? hit(p, '[data-s]', e => JS(e.dataset.s)?.see === a.c).slice(0, 1) : a.do === 'play' ? hit(p, '[data-s]', e => JS(e.dataset.s)?.use === a.c).slice(0, 1) : null,
    dalmuti: (p, a, V) => { if (!a.L) return null; const n = {}; a.L.forEach(x => n[x] = (n[x] || 0) + 1); return hit(p, '[data-t]', e => { const t = JS(e.dataset.t), x = V.h?.[t?.[1]]; if (!t || t[0] !== 'L' || !n[x]) return false; n[x]--; return e.getAttribute('aria-pressed') !== 'true'; }); },
    rummikub: (p, a, V) => { if (!a.T) return null; const all = a.T.flat(), h = V.h || [], put = all.filter(t => h.includes(t)); return hit(p, '.tb-a [data-t]', e => { const o = JS(e.dataset.t), L = o && typeof o === 'object' ? Object.values(o).flat() : [o]; return L.some(x => put.includes(x)) && e.getAttribute('aria-pressed') !== 'true'; }); },
    parade: (p, a) => a.do === 'play' ? hit(p, '[data-s]', e => JS(e.dataset.s)?.c === a.x) : null,
    semtennis: (p, a) => a.c ? hit(p, '[data-t]', e => { const t = JS(e.dataset.t); return t?.[0] === 'L' && a.c.includes(t[1]) && e.getAttribute('aria-pressed') !== 'true'; }) : null,
    soclover: (p, a) => a.do === 'put' ? hit(p, '[data-c]', e => +e.dataset.c === a.c).concat(hit(p, '[data-s]', e => +e.dataset.s === a.s)) : a.do === 'rot' ? [...p.querySelectorAll('[data-c],[data-s]')].filter(e => +e.dataset.c === a.c).slice(0, 1) : [...p.querySelectorAll('#chk')],
    splendor: (p, a) => ['buy', 'keep'].includes(a.do) && 'l' in a ? hit(p, '[data-s]', e => { const o = JS(e.dataset.s); return o && o.l === a.l && o.k === a.k; }) : a.g ? hit(p, '[data-g]', e => a.g.includes(+e.dataset.g)) : null,
    tichu: (p, a) => a.do === 'dragon' ? [...p.querySelectorAll(`.tb-s[data-p="${a.j}"]`)] : null,
  };
  function find(app, a, key, V) {
    const own = Q[key]?.(app, a, V); if (own) return own;
    const js = x => { try { return JSON.parse(x); } catch { return null; } }, eq = (x, y) => JSON.stringify(x) === JSON.stringify(y), sort = o => JSON.stringify(Object.entries(o || {}).sort()), A = [...app.querySelectorAll('[data-a]')].filter(e => !e.disabled), full = A.filter(e => { const o = js(e.dataset.a); return o && (sort(o) === sort(a) || o.do === a.do && Object.keys(o).every(k => Array.isArray(o[k]) && Array.isArray(a[k]) ? eq([...o[k]].sort(), [...a[k]].sort()) : eq(o[k], a[k]) || typeof o[k] === 'string' && o[k][0] === '$')); });
    if (full.length) return full.slice(0, 1); const out = [], vals = Object.entries(a).filter(([k]) => k !== 'do');
    app.querySelectorAll('[data-s],[data-t]').forEach(e => { if (e.disabled || e.getAttribute('aria-pressed') === 'true') return; const s = js(e.dataset.s), t = js(e.dataset.t); if (t && Array.isArray(t)) { const v = a[t[0]]; if (Array.isArray(v) ? v.includes(t[1]) : v !== undefined && eq(v, t[1])) out.push(e); return; } if (!s) return; for (const [k, v] of vals) { if (!(k in s)) continue; if (Array.isArray(v) && Array.isArray(s[k])) { if (s[k].length && v.includes(s[k].at(-1))) return out.push(e); } else if (Array.isArray(v) ? v.includes(s[k]) : eq(v, s[k])) return out.push(e); } });
    if (!out.length) for (const [k, v] of vals) for (const x of Array.isArray(v) ? v.flat() : [v]) app.querySelectorAll(`.tb-a [data-c="${CSS.escape(String(x))}"],[data-${k.toLowerCase()}="${CSS.escape(String(x))}"]`).forEach(e => !e.disabled && out.push(e));
    return [...new Set(out)].slice(0, 14);
  }
  function show(app, V, key) {
    let e = document.getElementById('hlp'); if (!on() || document.body.classList.contains('how') || !V || V.over) { if (e) e.hidden = true; return; }
    if (!e) { e = document.createElement('div'); e.id = 'hlp'; e.setAttribute('role', 'status'); app.after(e); } e.hidden = false; const L = (T[key] || []).map(x => /^([a-z0-9]+):(.*)$/s.exec(x)?.slice(1) || ['', x]), st = L.filter(x => !x[0] || x[0] === V.stage), Q = st.length ? st : L; let k = 0; for (const c of String(V.k ?? V.mk ?? '') + (V.rd || '')) k = k * 31 + c.charCodeAt(0) | 0;
    const tip = Q.length ? one(Q, k)[1] : '', r = V.mine && V.hp; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2z" fill="#ffc62e" stroke="#8a6200" stroke-width="1.500"/><path d="M9 19.500h6M10 22h4" stroke="#8a6200" stroke-width="1.800" stroke-linecap="round"/></svg><p>${r ? `<strong><i>추천</i>${r.t}</strong>` : ''}<span>${tip}</span></p>`;
    if (r?.a) find(app, r.a, key, V).forEach(x => x.classList.add('hl-on'));
  }
  return { on, make, show, find, T, S };
})();
window.HELP = HELP;

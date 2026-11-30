// 이모지 영화 맞추기: 관리자 페이지와 참가자 페이지가 함께 쓰는 설정과 문제 목록.

// 실시간 중계 서버(ntfy.sh, 무료·가입 불필요)와 채널 이름.
// 채널 이름을 아는 사람은 누구나 메시지를 보낼 수 있으니, 바꾸고 싶으면 아무도 모를 문자열로 바꾸세요.
// (단, 참가자 페이지는 아래 목록에 있는 번호만 화면에 띄우므로 엉뚱한 내용이 나오지는 않습니다.)
window.RELAY = "https://ntfy.sh";
window.TOPIC = "emoji-movie-iyayd3admwes";

// 이모지는 영화 제목이 아니라 줄거리·명장면·소품을 순서대로 옮긴 것입니다.
// k10m: true = 천만 관객 한국 영화
// 문제 목록. id는 서로 겹치지 않게 유지하세요(관리자가 보낸 번호로 문제를 찾습니다).
window.MOVIES = [
  // ── 한국 영화: 천만 관객 25편
  { id: 1, k10m: true, emoji: "⛵🌊🌀🐢⚔️🇯🇵", title: "명량" },
  { id: 2, k10m: true, emoji: "👮‍♂️🕵️‍♀️🍗🏪💊👊", title: "극한직업" },
  { id: 3, k10m: true, emoji: "👨‍🚒🔥💀⚖️👹👩‍🦳", title: "신과함께-죄와 벌" },
  { id: 4, k10m: true, emoji: "🚢❄️👦⛏️🇩🇪🏪", title: "국제시장" },
  { id: 5, k10m: true, emoji: "👮‍♂️👊🤵💸🚛😤", title: "베테랑" },
  { id: 6, k10m: true, emoji: "🌃🪖🚛🌉📞⭐", title: "서울의 봄" },
  { id: 7, k10m: true, emoji: "💎🦹‍♀️🧗🎰🏢🔫", title: "도둑들" },
  { id: 8, k10m: true, emoji: "👨‍👧🎒🌙🚔🎈😭", title: "7번방의 선물" },
  { id: 9, k10m: true, emoji: "🎯🔫👰💣🕵️‍♂️🇰🇷", title: "암살" },
  { id: 10, k10m: true, emoji: "👮‍♂️👊🇻🇳🔪💰🚌", title: "범죄도시2" },
  { id: 11, k10m: true, emoji: "👑👥🎭🍲📜😢", title: "광해, 왕이 된 남자" },
  { id: 12, k10m: true, emoji: "🎭🤹🪢👑🙈💔", title: "왕의 남자" },
  { id: 13, k10m: true, emoji: "🏠👴👦🧔💪⏳", title: "신과함께-인과 연" },
  { id: 14, k10m: true, emoji: "🚕🧑🏼🎥🛣️🪖😢", title: "택시운전사" },
  { id: 15, k10m: true, emoji: "👬👞🪖💥🖊️😭", title: "태극기 휘날리며" },
  { id: 16, k10m: true, emoji: "🚄🧟‍♂️👨‍👧🤰🏃‍♂️😱", title: "부산행" },
  { id: 17, k10m: true, emoji: "🏖️🌊🏙️🚁😱💔", title: "해운대" },
  { id: 18, k10m: true, emoji: "💰👨‍💼🍲👦🚔⚖️", title: "변호인" },
  { id: 19, k10m: true, emoji: "🏝️🪖🏋️‍♂️🎯🚌💥", title: "실미도" },
  { id: 20, k10m: true, emoji: "👮‍♂️👊🇯🇵💊🗡️🚗", title: "범죄도시3" },
  { id: 21, k10m: true, emoji: "🧧⛏️⚰️👻🦊🔥", title: "파묘" },
  { id: 22, k10m: true, emoji: "🏠⬇️🪨🍑🌧️🔪", title: "기생충" },
  { id: 23, k10m: true, emoji: "🌉🧪🐟👹👧🏹", title: "괴물" },
  { id: 24, k10m: true, emoji: "👮‍♂️👊💻🎰🇵🇭🔪", title: "범죄도시4" },
  { id: 25, k10m: true, emoji: "👦👑⛓️🏞️🛖👨‍🌾", title: "왕과 사는 남자" },

  // ── 한국 영화: 그 밖의 유명작
  { id: 26, emoji: "🔒📺🥟🔨🐙👅", title: "올드보이" },
  { id: 27, emoji: "🌾🌧️👗🔦🚂❓", title: "살인의 추억" },
  { id: 28, emoji: "🎴✋🔨💰🚂👩", title: "타짜" },
  { id: 29, emoji: "👧🏚️🔪💇‍♂️🔫👁️", title: "아저씨" },
  { id: 30, emoji: "🚇🤮👩👊🌳💌", title: "엽기적인 그녀" },
  { id: 31, emoji: "👧👧👧📼🏥💃", title: "써니" },
  { id: 32, emoji: "📐🏠💿🎧🌧️💔", title: "건축학개론" },
  { id: 33, emoji: "📞🏃‍♂️🔨🚗🌧️🏪", title: "추격자" },
  { id: 34, emoji: "🤵📰🪓✋🍸🎥", title: "내부자들" },
  { id: 35, emoji: "🕵️‍♂️🤵🛗🔪🤝👑", title: "신세계" },
  { id: 36, emoji: "👁️👤👑🦊🐺🏹", title: "관상" },
  { id: 37, emoji: "👵📸👩🎤🚌🩸", title: "수상한 그녀" },
  { id: 38, emoji: "📻🎤👩‍👦👴❗😱", title: "과속스캔들" },
  { id: 39, emoji: "⛷️🦅🇰🇷👨‍👦🏔️🥇", title: "국가대표" },
  { id: 40, emoji: "🏔️🌽💥🍿🦋🪖", title: "웰컴 투 동막골" },
  { id: 41, emoji: "🇰🇷🇰🇵🌉🍫🔫💂", title: "공동경비구역 JSA" },
  { id: 42, emoji: "🐟🔫🕵️‍♂️👩💣⚽", title: "쉬리" },
  { id: 43, emoji: "👬👬🏫🏃‍♂️🔪🌊", title: "친구" },
  { id: 44, emoji: "🏃‍♂️🦓🍫👩‍👦🏅💪", title: "말아톤" },
  { id: 45, emoji: "👵👦🏔️🍗🧵🚌", title: "집으로" },
  { id: 46, emoji: "☔🧥🏃‍♀️💌🪲📿", title: "클래식" },
  { id: 47, emoji: "🐺👦👧🎸❄️⏳", title: "늑대소년" },
  { id: 48, emoji: "🚂❄️🍫🪓👦⚙️", title: "설국열차" },
  { id: 49, emoji: "🏚️👹📸🐓🩸🌧️", title: "곡성" },
  { id: 50, emoji: "📚🧤🌳🕵️‍♀️👭💰", title: "아가씨" },
  { id: 51, emoji: "🚂🕵️‍♂️💣🇯🇵🎭🍶", title: "밀정" },
  { id: 52, emoji: "🧗‍♂️☁️☠️🏢🗑️🚁", title: "엑시트" },
  { id: 53, emoji: "👮‍♂️👮‍♂️🏃‍♂️🌃🥊🚐", title: "청년경찰" },
  { id: 54, emoji: "📱🍽️🤫🌕👥💥", title: "완벽한 타인" },
  { id: 55, emoji: "🇰🇵🇰🇷👮‍♂️🤝🔫🚗", title: "공조" },
  { id: 56, emoji: "⛰️🕵️‍♂️👩📱🌊🌫️", title: "헤어질 결심" },
  { id: 57, emoji: "🤵📞🤝🔫🚢💰", title: "범죄와의 전쟁" },
  { id: 58, emoji: "🌱👵🇺🇸🏡🔥💧", title: "미나리" },
  { id: 59, emoji: "🎤👩⚖️🔪✨💃", title: "미녀는 괴로워" },
  { id: 60, emoji: "🚗🕳️🪨💧📱🐕", title: "터널" },

  // ── 애니메이션
  { id: 61, emoji: "🦁👑🐗🐒🌅😢", title: "라이온 킹" },
  { id: 62, emoji: "👸❄️🏔️⛄👭🧤", title: "겨울왕국" },
  { id: 63, emoji: "🧞‍♂️🪔🐒🕌🧕✨", title: "알라딘" },
  { id: 64, emoji: "🌹🏰🕯️🫖📚💃", title: "미녀와 야수" },
  { id: 65, emoji: "🧜‍♀️🐙🗣️🦀🤴🌊", title: "인어공주" },
  { id: 66, emoji: "🍎🪞👸⛏️💤💋", title: "백설공주" },
  { id: 67, emoji: "👠🎃🕛🐭👗🤴", title: "신데렐라" },
  { id: 68, emoji: "👸🧵💤🐉🗡️💋", title: "잠자는 숲속의 공주" },
  { id: 69, emoji: "🪵👦🤥👃🐋🧚", title: "피노키오" },
  { id: 70, emoji: "🧚✨🏴‍☠️🐊⏰👦", title: "피터 팬" },
  { id: 71, emoji: "💇‍♀️🗼🍳🦎🏮👑", title: "라푼젤" },
  { id: 72, emoji: "👧⚔️🐉🦗💇‍♀️🏯", title: "뮬란" },
  { id: 73, emoji: "🦍👶🌴🪢👩🐘", title: "타잔" },
  { id: 74, emoji: "🌊🛶🐓🪝🌋💚", title: "모아나" },
  { id: 75, emoji: "🐰👮‍♀️🦊🦥🚓🥕", title: "주토피아" },
  { id: 76, emoji: "🏠✨🦋🕯️👓💃", title: "엔칸토" },
  { id: 77, emoji: "🤠🚀🧸👦📦🚚", title: "토이 스토리" },
  { id: 78, emoji: "🐠🔍🌊🦈🐢🦷", title: "니모를 찾아서" },
  { id: 79, emoji: "👹👁️👧🚪😱⚡", title: "몬스터 주식회사" },
  { id: 80, emoji: "👴🏠🎈👦🐕🏞️", title: "업" },
  { id: 81, emoji: "🤖🗑️🌱🚀💕🌍", title: "월-E" },
  { id: 82, emoji: "👧😄😢😡🧠🏝️", title: "인사이드 아웃" },
  { id: 83, emoji: "💀🎸🌼👦👵🐕", title: "코코" },
  { id: 84, emoji: "🐀👨‍🍳🍲🇫🇷📰⭐", title: "라따뚜이" },
  { id: 85, emoji: "👨‍👩‍👧‍👦🦸‍♂️🤖🏝️💪🏃‍♂️", title: "인크레더블" },
  { id: 86, emoji: "🚗🏁🛣️🌵🚙🏆", title: "카" },
  { id: 87, emoji: "🎹🎷🕳️👻🐈⭐", title: "소울" },
  { id: 88, emoji: "🔥💧💑🏪🌊🏙️", title: "엘리멘탈" },
  { id: 89, emoji: "🟢👹🐴👸🐉🏰", title: "슈렉" },
  { id: 90, emoji: "🐼🍜🥋🐢📜🐆", title: "쿵푸팬더" },
  { id: 91, emoji: "🦹‍♂️🌕👧👧👧🍌", title: "슈퍼배드" },
  { id: 92, emoji: "💛🍌🥽👑🇬🇧😆", title: "미니언즈" },
  { id: 93, emoji: "🐉👦🤝🪓⛵🔥", title: "드래곤 길들이기" },
  { id: 94, emoji: "🦁🦓🦒🦛🐧🏝️", title: "마다가스카" },
  { id: 95, emoji: "🦣🦥🐿️🌰❄️👶", title: "아이스 에이지" },
  { id: 96, emoji: "👶👔💼🍼👦🐶", title: "보스 베이비" },
  { id: 97, emoji: "🐨🎤🎭🐷🦍🦔", title: "씽" },
  { id: 98, emoji: "🤖🎈👦🩺🥋🌉", title: "빅 히어로" },
  { id: 99, emoji: "🐔🥚🦆🦡🌾😢", title: "마당을 나온 암탉" },
  { id: 100, emoji: "🌳🐱🚌☔👧🌰", title: "이웃집 토토로" },
  { id: 101, emoji: "👧🐷🛁🐉👻🚂", title: "센과 치히로의 행방불명" },
  { id: 102, emoji: "🏰🦵🔥👵🧙‍♂️🚪", title: "하울의 움직이는 성" },
  { id: 103, emoji: "🐟👧🌊🍜👦🪣", title: "벼랑 위의 포뇨" },
  { id: 104, emoji: "🐺👧🌲🦌🗡️🐗", title: "모노노케 히메" },
  { id: 105, emoji: "☄️🔄👦👧🧶🌆", title: "너의 이름은" },
  { id: 106, emoji: "🚪🪑🐈🔑🪱🌏", title: "스즈메의 문단속" },
  { id: 107, emoji: "☔🙏☀️👧🌆🎈", title: "날씨의 아이" },
  { id: 108, emoji: "🚂🔥🗡️😴👹🍱", title: "귀멸의 칼날: 무한열차편" },
  { id: 109, emoji: "🏀🔥👦🌊🙌⏱️", title: "더 퍼스트 슬램덩크" },
  { id: 110, emoji: "🎤👧👧👧⚔️👹🐯", title: "케이팝 데몬 헌터스" },

  // ── 할리우드·해외 영화
  { id: 111, emoji: "🚢🎨💎🧊🚪💔", title: "타이타닉" },
  { id: 112, emoji: "🦟🧬🦖🚙🥤🏝️", title: "쥬라기 공원" },
  { id: 113, emoji: "⚡👓🦉🚂🧙‍♂️🏰", title: "해리 포터" },
  { id: 114, emoji: "💍🧙‍♂️👣🌋👁️🧝", title: "반지의 제왕" },
  { id: 115, emoji: "⚔️🌌🤖👨‍👦✋💫", title: "스타워즈" },
  { id: 116, emoji: "💊🕶️🐇📞💻🕴️", title: "매트릭스" },
  { id: 117, emoji: "🌽🚀🕳️⏳📚👧", title: "인터스텔라" },
  { id: 118, emoji: "💤🌀🏙️🎩🚐🌊", title: "인셉션" },
  { id: 119, emoji: "🦽👽🔵🌳🐉🏹", title: "아바타" },
  { id: 120, emoji: "🧤💎🫰⏳🍔😭", title: "어벤져스: 엔드게임" },
  { id: 121, emoji: "🕳️🔧🦾❤️‍🔥🚀💥", title: "아이언맨" },
  { id: 122, emoji: "🕷️🤏👦🕸️🏙️🍕", title: "스파이더맨" },
  { id: 123, emoji: "🦇🃏🚓💥🪙🏥", title: "다크 나이트" },
  { id: 124, emoji: "🔨⚡👑🌈👁️🧔", title: "토르" },
  { id: 125, emoji: "🛡️💉🇺🇸🧊💪⭐", title: "캡틴 아메리카" },
  { id: 126, emoji: "🐆👑🌍💜🙅‍♂️⚔️", title: "블랙 팬서" },
  { id: 127, emoji: "📼🎧🌳🦝🚀💃", title: "가디언즈 오브 갤럭시" },
  { id: 128, emoji: "🚗💥👐🌀⏳🧥", title: "닥터 스트레인지" },
  { id: 129, emoji: "🔴⚔️🤬🌮🦄😂", title: "데드풀" },
  { id: 130, emoji: "👶🚀🌾👓🦸‍♂️💎", title: "슈퍼맨" },
  { id: 131, emoji: "👸🛡️🪢⚔️🏝️✈️", title: "원더우먼" },
  { id: 132, emoji: "🔱🌊🧜‍♂️👑🦈🐙", title: "아쿠아맨" },
  { id: 133, emoji: "🚗🤖🟡🔫🧊👓", title: "트랜스포머" },
  { id: 134, emoji: "🏴‍☠️🧭🍾💀🚢⚓", title: "캐리비안의 해적" },
  { id: 135, emoji: "🕶️📼💥🧗‍♂️🎭🚁", title: "미션 임파서블" },
  { id: 136, emoji: "🤖🕶️🏍️👦👍🔥", title: "터미네이터 2" },
  { id: 137, emoji: "🚗⚡⏰👨‍🔬🎸🛹", title: "백 투 더 퓨처" },
  { id: 138, emoji: "👽🚲🌕👆📞🏠", title: "E.T." },
  { id: 139, emoji: "🦈🏖️😱🚤🩸🎵", title: "죠스" },
  { id: 140, emoji: "✈️🕶️🏍️🏐🎹🇺🇸", title: "탑건" },
  { id: 141, emoji: "👦🏠🎄🪤🦹🦹", title: "나 홀로 집에" },
  { id: 142, emoji: "🍫🏃‍♂️🪶🏓🦐🚌", title: "포레스트 검프" },
  { id: 143, emoji: "⛓️📖🔨🖼️🕳️🌧️", title: "쇼생크 탈출" },
  { id: 144, emoji: "🪴🔫👧🥛🕶️💊", title: "레옹" },
  { id: 145, emoji: "🎹💃🌃⭐🚗🎷", title: "라라랜드" },
  { id: 146, emoji: "🚪⏪👰☔👨‍👦🏖️", title: "어바웃 타임" },
  { id: 147, emoji: "📓👵👴🛶🌧️💋", title: "노트북" },
  { id: 148, emoji: "🎸🎤🗽🎧🎧🍸", title: "비긴 어게인" },
  { id: 149, emoji: "🎩🎪🐘🧔‍♀️🎤🔥", title: "위대한 쇼맨" },
  { id: 150, emoji: "🎤👑🦷🎹🏟️🐈", title: "보헤미안 랩소디" },
  { id: 151, emoji: "🤡🪜💃📺🔫🩸", title: "조커" },
  { id: 152, emoji: "🕴️☂️👓🍺🐶💥", title: "킹스맨" },
  { id: 153, emoji: "🏎️💨👨‍👩‍👧‍👦🔧🍺🚓", title: "분노의 질주" },
  { id: 154, emoji: "📺🎥👋🚪⛵🌊", title: "트루먼 쇼" },
  { id: 155, emoji: "🍫🎫🏭🎩👦🐿️", title: "찰리와 초콜릿 공장" },
  { id: 156, emoji: "🏛️🌙🦖🐒🔦🗿", title: "박물관이 살아있다" },
  { id: 157, emoji: "👰💌👨👨👨🇬🇷", title: "맘마미아!" },
  { id: 158, emoji: "👦👁️👻🧑‍⚕️🥶💍", title: "식스 센스" },
  { id: 159, emoji: "🦍🏝️👱‍♀️🏢✈️💔", title: "킹콩" },
  { id: 160, emoji: "✈️🏝️🏐📦🔥🧔", title: "캐스트 어웨이" },
  { id: 161, emoji: "⚔️🏟️🐅👎👑🌾", title: "글래디에이터" },
  { id: 162, emoji: "☄️🌍🚀👨‍👧⛏️💥", title: "아마겟돈" },
  { id: 163, emoji: "🌊❄️🗽📚🔥🐺", title: "투모로우" },
  { id: 164, emoji: "🌍💥🌊🚢✈️🏔️", title: "2012" },
  { id: 165, emoji: "👩‍🚀🛰️💥🌍🧯😮‍💨", title: "그래비티" },
  { id: 166, emoji: "👨‍🚀🔴🥔💩🚀📡", title: "마션" },
  { id: 167, emoji: "🤠🪢🐍🗿🪨🏃‍♂️", title: "인디아나 존스" },
  { id: 168, emoji: "🎲🦏🐒🌴🎮💪", title: "쥬만지" },
  { id: 169, emoji: "🕴️🕴️🕶️👽🔦🧠", title: "맨 인 블랙" },
  { id: 170, emoji: "👻🚫🔫🚗🏙️☁️", title: "고스트버스터즈" },
  { id: 171, emoji: "👻🏺💑🪙🔮😢", title: "사랑과 영혼" },
  { id: 172, emoji: "👨👵🎭🧹👶🍰", title: "미세스 다웃파이어" },
  { id: 173, emoji: "🦖🎢🧬🏍️🦕🌋", title: "쥬라기 월드" },
  { id: 174, emoji: "🏢🎄🔫🦶🩸👮‍♂️", title: "다이 하드" },
  { id: 175, emoji: "🥊🥩🏃‍♂️🪜🙌💪", title: "록키" },
  { id: 176, emoji: "🪖🏖️💥🔍👦🇺🇸", title: "라이언 일병 구하기" },
  { id: 177, emoji: "👨‍👦🪖🎮🚜🤫😢", title: "인생은 아름다워" },
  { id: 178, emoji: "👨‍🏫📖🧍‍♂️🪑✊🍂", title: "죽은 시인의 사회" },
  { id: 179, emoji: "🎓👬👦🔧👶🇮🇳", title: "세 얼간이" },
  { id: 180, emoji: "👠👜👩‍💼☕📱🗽", title: "악마는 프라다를 입는다" },
  { id: 181, emoji: "🎄✈️💌🪧🎶💕", title: "러브 액츄얼리" },
  { id: 182, emoji: "👴💼👩‍💻🧦👗🤝", title: "인턴" },
  { id: 183, emoji: "🎰💰🕴️🕴️🕴️💥", title: "오션스 일레븐" },
  { id: 184, emoji: "🍞⛓️🕯️🇫🇷🎶🚩", title: "레미제라블" },
  { id: 185, emoji: "🎭🎹🕯️🌹👩💔", title: "오페라의 유령" },
  { id: 186, emoji: "🧬🦸‍♂️🧲🦽🔪🏫", title: "엑스맨" },
  { id: 187, emoji: "🐒🧪🧠🐎🌉🗽", title: "혹성탈출" },
  { id: 188, emoji: "🤫👂👹👶🌽🔥", title: "콰이어트 플레이스" },
  { id: 189, emoji: "☕🥄😢🪑🦌📸", title: "겟 아웃" },
  { id: 190, emoji: "🪚⛓️🚽🎭🧩🩸", title: "쏘우" },
  { id: 191, emoji: "🏚️👏👻✝️🪆😱", title: "컨저링" },
  { id: 192, emoji: "🤡🎈⛵🌧️🕳️👦", title: "그것" },
  { id: 193, emoji: "📞🔪😱🎭🍿🏠", title: "스크림" },
  { id: 194, emoji: "🚪❄️🦁👧🧙‍♀️🍬", title: "나니아 연대기" },
  { id: 195, emoji: "🐅🚣👦🌊🐋🏝️", title: "라이프 오브 파이" },
  { id: 196, emoji: "🏜️🪱👁️🔵🗡️👑", title: "듄" },
  { id: 197, emoji: "💣⚛️👨‍🔬🎩🔥🏜️", title: "오펜하이머" },
  { id: 198, emoji: "🩷👱‍♀️👠🏖️🚗🌍", title: "바비" },
  { id: 199, emoji: "🧟‍♂️🧟‍♂️🧗🧱✈️💉", title: "월드워Z" },
  { id: 200, emoji: "👨🐕🏙️🧟‍♂️🌽🔫", title: "나는 전설이다" },
];

// 두 페이지가 주고받는 메시지 형식:
//   { t: "q", id }  문제 출제      { t: "a", id }  정답 공개      { t: "c" }  화면 비우기
// 이모지 개수(국기·숫자키 등 합쳐진 글자는 1개로 셈) — 화면에서 글자 크기를 맞출 때 사용
window.emojiCount = str => {
  try { return [...new Intl.Segmenter("ko", { granularity: "grapheme" }).segment(str)].length; }
  catch (e) { return Math.ceil([...str].length / 1.5); }
};

window.findMovie = id => window.MOVIES.find(m => m.id === Number(id)) || null;

window.parseMsg = raw => {
  try {
    const m = JSON.parse(raw);
    if (m.t === "c") return { t: "c" };
    if ((m.t === "q" || m.t === "a") && window.findMovie(m.id)) return { t: m.t, id: Number(m.id) };
  } catch (e) {}
  return null;
};

// 현재 상태(가장 최근 문제와 정답 공개 여부)를 지난 메시지들로부터 계산.
window.reduceState = (state, msg) => {
  if (!msg) return state;
  if (msg.t === "c") return { id: null, revealed: false };
  if (msg.t === "q") return { id: msg.id, revealed: false };
  if (msg.t === "a" && msg.id === state.id) return { id: state.id, revealed: true };
  return state;
};

// 채널 구독: 처음 접속하면 최근 12시간 기록으로 현재 상태를 맞추고, 그 뒤로는 실시간으로 받는다.
// onMsg(msg, isLive), onStatus("live" | "connecting" | "offline")
window.subscribe = (onMsg, onStatus) => {
  const base = `${window.RELAY}/${encodeURIComponent(window.TOPIC)}`;
  let es = null, lastId = null, retry = 1000;

  const handle = (data, live) => {
    let ev;
    try { ev = JSON.parse(data); } catch (e) { return; }
    if (ev.event !== "message") return;
    lastId = ev.id;
    onMsg(window.parseMsg(ev.message), live);
  };

  const connect = () => {
    onStatus("connecting");
    // 놓친 메시지가 있으면 마지막으로 받은 것 이후부터 다시 받는다.
    es = new EventSource(`${base}/sse${lastId ? `?since=${encodeURIComponent(lastId)}` : ""}`);
    es.onopen = () => { retry = 1000; onStatus("live"); };
    es.onmessage = e => handle(e.data, true);
    es.onerror = () => {
      es.close();
      onStatus("offline");
      setTimeout(connect, retry);
      retry = Math.min(retry * 2, 15000);
    };
  };

  fetch(`${base}/json?poll=1&since=12h`)
    .then(r => (r.ok ? r.text() : ""))
    .then(text => text.split("\n").filter(Boolean).forEach(line => handle(line, false)))
    .catch(() => {})
    .finally(connect);
};

window.publish = msg =>
  fetch(`${window.RELAY}/${encodeURIComponent(window.TOPIC)}`, { method: "POST", body: JSON.stringify(msg) })
    .then(r => { if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status }); });

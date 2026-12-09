// 이모지 영화 맞추기: 관리자 페이지와 참가자 페이지가 함께 쓰는 설정과 문제 목록.

// 실시간 중계 서버(ntfy.sh, 무료·가입 불필요)와 채널 이름.
// 채널 이름을 아는 사람은 누구나 메시지를 보낼 수 있으니, 바꾸고 싶으면 아무도 모를 문자열로 바꾸세요.
// (단, 참가자 페이지는 아래 목록에 있는 번호만 화면에 띄우므로 엉뚱한 내용이 나오지는 않습니다.)
window.RELAY = "https://ntfy.sh";
window.TOPIC = "emoji-movie-iyayd3admwes";

// 이모지는 영화 제목이 아니라 줄거리·명장면·소품을 순서대로 옮긴 것입니다(4~5개).
// genre(장르)와 year(처음 개봉한 연도)는 관리자가 힌트 버튼을 누르면 차례로 참가자에게 보여 줍니다.
// k10m: true = 천만 관객 한국 영화
// 문제 목록. id는 서로 겹치지 않게 유지하세요(관리자가 보낸 번호로 문제를 찾습니다).
window.MOVIES = [
  // ── 한국 영화: 천만 관객 25편
  { id: 1, k10m: true, emoji: "1️⃣2️⃣⛵🌊🌀🐢🔥⚔️", title: "명량", genre: "사극·전쟁", year: 2014 },
  { id: 2, k10m: true, emoji: "👮‍♂️🍖🍗🏪💊👊", title: "극한직업", genre: "코미디·액션", year: 2019 },
  { id: 3, k10m: true, emoji: "👨‍🚒🔥💀⚖️👩‍🦳", title: "신과함께-죄와 벌", genre: "판타지", year: 2017 },
  { id: 4, k10m: true, emoji: "🚢❄️👦⛏️🏪", title: "국제시장", genre: "드라마", year: 2014 },
  { id: 5, k10m: true, emoji: "👮‍♂️👊🤵💸", title: "베테랑", genre: "액션·범죄", year: 2015 },
  { id: 6, k10m: true, emoji: "🌃🪖🚛🌉📞", title: "서울의 봄", genre: "드라마·역사", year: 2023 },
  { id: 7, k10m: true, emoji: "💎🦹‍♀️🧗🎰🔫", title: "도둑들", genre: "범죄·액션", year: 2012 },
  { id: 8, k10m: true, emoji: "👨‍👧🎒🚔🎈😭", title: "7번방의 선물", genre: "드라마·코미디", year: 2013 },
  { id: 9, k10m: true, emoji: "🎯🔫👰💣", title: "암살", genre: "액션·시대극", year: 2015 },
  { id: 10, k10m: true, emoji: "👮‍♂️👊🇻🇳🔪💰", title: "범죄도시2", genre: "액션·범죄", year: 2022 },
  { id: 11, k10m: true, emoji: "👑👥🎭🍲", title: "광해, 왕이 된 남자", genre: "사극", year: 2012 },
  { id: 12, k10m: true, emoji: "🎭🤹🪢👑", title: "왕의 남자", genre: "사극", year: 2005 },
  { id: 13, k10m: true, emoji: "🏠👴👦🧔⏳", title: "신과함께-인과 연", genre: "판타지", year: 2018 },
  { id: 14, k10m: true, emoji: "🚕🧑🏼🎥🪖😢", title: "택시운전사", genre: "드라마·역사", year: 2017 },
  { id: 15, k10m: true, emoji: "👬👞🪖💥😭", title: "태극기 휘날리며", genre: "전쟁", year: 2004 },
  { id: 16, k10m: true, emoji: "🚄🧟‍♂️👨‍👧🤰😱", title: "부산행", genre: "좀비·액션", year: 2016 },
  { id: 17, k10m: true, emoji: "🏖️🌊🏙️🚁😱", title: "해운대", genre: "재난", year: 2009 },
  { id: 18, k10m: true, emoji: "💰👨‍💼🍲🚔⚖️", title: "변호인", genre: "드라마", year: 2013 },
  { id: 19, k10m: true, emoji: "🏝️🪖🏋️‍♂️🚌💥", title: "실미도", genre: "액션·드라마", year: 2003 },
  { id: 20, k10m: true, emoji: "👮‍♂️👊🇯🇵💊🗡️", title: "범죄도시3", genre: "액션·범죄", year: 2023 },
  { id: 21, k10m: true, emoji: "🧧⛏️⚰️👻🦊", title: "파묘", genre: "오컬트·미스터리", year: 2024 },
  { id: 22, k10m: true, emoji: "🏠⬇️🍜🍑🌧️", title: "기생충", genre: "블랙코미디·스릴러", year: 2019 },
  { id: 23, k10m: true, emoji: "🌉🧪👹👧🏹", title: "괴물", genre: "괴수·드라마", year: 2006 },
  { id: 24, k10m: true, emoji: "👮‍♂️👊💻🎰🇵🇭", title: "범죄도시4", genre: "액션·범죄", year: 2024 },
  { id: 25, k10m: true, emoji: "👦👑⛓️🛖👨‍🌾", title: "왕과 사는 남자", genre: "사극", year: 2026 },

  // ── 한국 영화: 그 밖의 유명작
  { id: 26, emoji: "🔒📺🥟🔨🐙", title: "올드보이", genre: "스릴러", year: 2003 },
  { id: 27, emoji: "🌾🌧️👗🔦🚂", title: "살인의 추억", genre: "범죄·스릴러", year: 2003 },
  { id: 28, emoji: "🎴✋🔨💰", title: "타짜", genre: "범죄·드라마", year: 2006 },
  { id: 29, emoji: "👧🏚️🔪💇‍♂️🔫", title: "아저씨", genre: "액션", year: 2010 },
  { id: 30, emoji: "🚇🤮👩👊💌", title: "엽기적인 그녀", genre: "로맨틱 코미디", year: 2001 },
  { id: 31, emoji: "👧👧👧📼💃", title: "써니", genre: "코미디·드라마", year: 2011 },
  { id: 32, emoji: "📐🏠💿🎧💔", title: "건축학개론", genre: "로맨스", year: 2012 },
  { id: 33, emoji: "📞🏃‍♂️🔨🌧️🏪", title: "추격자", genre: "범죄·스릴러", year: 2008 },
  { id: 34, emoji: "🤵📰🪓✋🍸", title: "내부자들", genre: "범죄·드라마", year: 2015 },
  { id: 35, emoji: "🕵️‍♂️🤵🛗🔪👑", title: "신세계", genre: "범죄·느와르", year: 2013 },
  { id: 36, emoji: "👁️👤👑🐺🏹", title: "관상", genre: "사극", year: 2013 },
  { id: 37, emoji: "👵📸👩🎤", title: "수상한 그녀", genre: "코미디", year: 2014 },
  { id: 38, emoji: "📻🎤👩‍👦👴😱", title: "과속스캔들", genre: "코미디", year: 2008 },
  { id: 39, emoji: "⛷️🦅🇰🇷🏔️", title: "국가대표", genre: "스포츠·드라마", year: 2009 },
  { id: 40, emoji: "🏔️🌽💥🍿🦋", title: "웰컴 투 동막골", genre: "전쟁·코미디", year: 2005 },
  { id: 41, emoji: "🇰🇷🇰🇵🌉🍫🔫", title: "공동경비구역 JSA", genre: "미스터리·드라마", year: 2000 },
  { id: 42, emoji: "🐟🔫🕵️‍♂️👩💣", title: "쉬리", genre: "액션·첩보", year: 1999 },
  { id: 43, emoji: "👬👬🏫🔪🌊", title: "친구", genre: "드라마·느와르", year: 2001 },
  { id: 44, emoji: "🏃‍♂️🦓🍫👩‍👦🏅", title: "말아톤", genre: "드라마", year: 2005 },
  { id: 45, emoji: "👵👦🏔️🍗🚌", title: "집으로", genre: "드라마", year: 2002 },
  { id: 46, emoji: "☔🧥🏃‍♀️💌🪲", title: "클래식", genre: "로맨스", year: 2003 },
  { id: 47, emoji: "🐺👦👧🎸❄️", title: "늑대소년", genre: "판타지·로맨스", year: 2012 },
  { id: 48, emoji: "🚂❄️🍫🪓⚙️", title: "설국열차", genre: "SF·액션", year: 2013 },
  { id: 49, emoji: "🏚️👹📸🐓🩸", title: "곡성", genre: "미스터리·공포", year: 2016 },
  { id: 50, emoji: "📚🧤🌳👭💰", title: "아가씨", genre: "스릴러", year: 2016 },
  { id: 51, emoji: "🚂🕵️‍♂️💣🇯🇵🎭", title: "밀정", genre: "시대극·첩보", year: 2016 },
  { id: 52, emoji: "🧗‍♂️☁️☠️🏢🗑️", title: "엑시트", genre: "재난·코미디", year: 2019 },
  { id: 53, emoji: "👮‍♂️👮‍♂️🏃‍♂️🌃🥊", title: "청년경찰", genre: "액션·코미디", year: 2017 },
  { id: 54, emoji: "📱🍽️🤫🌕👥", title: "완벽한 타인", genre: "코미디·드라마", year: 2018 },
  { id: 55, emoji: "🇰🇵🇰🇷👮‍♂️🤝🔫", title: "공조", genre: "액션", year: 2017 },
  { id: 56, emoji: "⛰️🕵️‍♂️👩📱🌊", title: "헤어질 결심", genre: "로맨스·미스터리", year: 2022 },
  { id: 57, emoji: "🤵📞🤝🔫💰", title: "범죄와의 전쟁", genre: "범죄·드라마", year: 2012 },
  { id: 58, emoji: "🌱👵🇺🇸🏡🔥", title: "미나리", genre: "드라마", year: 2020 },
  { id: 59, emoji: "🎤👩🔪✨💃", title: "미녀는 괴로워", genre: "로맨틱 코미디", year: 2006 },
  { id: 60, emoji: "🚗🕳️🪨💧🐕", title: "터널", genre: "재난·드라마", year: 2016 },

  // ── 애니메이션
  { id: 61, emoji: "🦁👑🐗🐒😢", title: "라이온 킹", genre: "애니메이션 · 뮤지컬·모험", year: 1994 },
  { id: 62, emoji: "👸❄️🏔️⛄👭", title: "겨울왕국", genre: "애니메이션 · 뮤지컬·판타지", year: 2013 },
  { id: 63, emoji: "🧞‍♂️🪔🐒🕌✨", title: "알라딘", genre: "애니메이션 · 뮤지컬·모험", year: 1992 },
  { id: 64, emoji: "🌹🏰🕯️🫖📚", title: "미녀와 야수", genre: "애니메이션 · 뮤지컬·로맨스", year: 1991 },
  { id: 65, emoji: "🧜‍♀️🐙🗣️🦀🤴", title: "인어공주", genre: "애니메이션 · 뮤지컬·판타지", year: 1989 },
  { id: 66, emoji: "🍎🪞👸⛏️💋", title: "백설공주", genre: "애니메이션 · 동화", year: 1937 },
  { id: 67, emoji: "👠🎃🕛🐭🤴", title: "신데렐라", genre: "애니메이션 · 동화", year: 1950 },
  { id: 68, emoji: "👸🧵💤🐉💋", title: "잠자는 숲속의 공주", genre: "애니메이션 · 동화", year: 1959 },
  { id: 69, emoji: "🪵👦🤥👃🐋", title: "피노키오", genre: "애니메이션 · 동화·모험", year: 1940 },
  { id: 70, emoji: "🧚✨🏴‍☠️🐊⏰", title: "피터 팬", genre: "애니메이션 · 모험·판타지", year: 1953 },
  { id: 71, emoji: "💇‍♀️🗼🍳🦎🏮", title: "라푼젤", genre: "애니메이션 · 뮤지컬·모험", year: 2010 },
  { id: 72, emoji: "👧⚔️🐉🦗💇‍♀️", title: "뮬란", genre: "애니메이션 · 액션·모험", year: 1998 },
  { id: 73, emoji: "🦍👶🌴🪢👩", title: "타잔", genre: "애니메이션 · 모험", year: 1999 },
  { id: 74, emoji: "🌊🛶🐓🪝🌋", title: "모아나", genre: "애니메이션 · 뮤지컬·모험", year: 2016 },
  { id: 75, emoji: "🐰👮‍♀️🦊🦥🥕", title: "주토피아", genre: "애니메이션 · 코미디·수사", year: 2016 },
  { id: 76, emoji: "🏠✨🦋🕯️👓", title: "엔칸토", genre: "애니메이션 · 뮤지컬·가족", year: 2021 },
  { id: 77, emoji: "🤠🚀🧸👦📦", title: "토이 스토리", genre: "애니메이션 · 모험·코미디", year: 1995 },
  { id: 78, emoji: "🐠🔍🦈🐢🦷", title: "니모를 찾아서", genre: "애니메이션 · 모험", year: 2003 },
  { id: 79, emoji: "👹👁️👧🚪😱", title: "몬스터 주식회사", genre: "애니메이션 · 코미디", year: 2001 },
  { id: 80, emoji: "👴🏠🎈👦🐕", title: "업", genre: "애니메이션 · 모험", year: 2009 },
  { id: 81, emoji: "🤖🗑️🌱🚀🌍", title: "월-E", genre: "애니메이션 · SF·로맨스", year: 2008 },
  { id: 82, emoji: "👧🧠😄😢😡🤢😨", title: "인사이드 아웃", genre: "애니메이션 · 코미디·드라마", year: 2015 },
  { id: 83, emoji: "💀🎸🌼👦👵", title: "코코", genre: "애니메이션 · 뮤지컬·가족", year: 2017 },
  { id: 84, emoji: "🐀👨‍🍳🍲🇫🇷", title: "라따뚜이", genre: "애니메이션 · 코미디", year: 2007 },
  { id: 85, emoji: "👨‍👩‍👧‍👦🦸‍♂️🤖🏝️", title: "인크레더블", genre: "애니메이션 · 히어로·액션", year: 2004 },
  { id: 86, emoji: "🚗🏁🛣️🌵🏆", title: "카", genre: "애니메이션 · 스포츠·코미디", year: 2006 },
  { id: 87, emoji: "🎹🎷🕳️👻🐈", title: "소울", genre: "애니메이션 · 판타지·드라마", year: 2020 },
  { id: 88, emoji: "🔥💧💑🏪", title: "엘리멘탈", genre: "애니메이션 · 로맨스·판타지", year: 2023 },
  { id: 89, emoji: "🟢👹🐴👸🐉", title: "슈렉", genre: "애니메이션 · 코미디·판타지", year: 2001 },
  { id: 90, emoji: "🐼🍜🥋🐢📜", title: "쿵푸팬더", genre: "애니메이션 · 액션·코미디", year: 2008 },
  { id: 91, emoji: "🦹‍♂️🌕👧👧👧", title: "슈퍼배드", genre: "애니메이션 · 코미디", year: 2010 },
  { id: 92, emoji: "💛🍌🥽👑🇬🇧", title: "미니언즈", genre: "애니메이션 · 코미디", year: 2015 },
  { id: 93, emoji: "🐉👦🤝🪓🔥", title: "드래곤 길들이기", genre: "애니메이션 · 모험·판타지", year: 2010 },
  { id: 94, emoji: "🦁🦓🦒🦛🐧", title: "마다가스카", genre: "애니메이션 · 코미디·모험", year: 2005 },
  { id: 95, emoji: "🦣🦥🐿️🌰👶", title: "아이스 에이지", genre: "애니메이션 · 코미디·모험", year: 2002 },
  { id: 96, emoji: "👶👔💼🍼👦", title: "보스 베이비", genre: "애니메이션 · 코미디", year: 2017 },
  { id: 97, emoji: "🐨🎤🎭🐷🦍", title: "씽", genre: "애니메이션 · 뮤지컬·코미디", year: 2016 },
  { id: 98, emoji: "🤖🎈👦🩺🥋", title: "빅 히어로", genre: "애니메이션 · 히어로·SF", year: 2014 },
  { id: 99, emoji: "🐔🥚🦆🦡😢", title: "마당을 나온 암탉", genre: "애니메이션 · 드라마", year: 2011 },
  { id: 100, emoji: "🌳🐱🚌☔👧", title: "이웃집 토토로", genre: "애니메이션 · 판타지", year: 1988 },
  { id: 101, emoji: "👧🐷🛁🐉👻", title: "센과 치히로의 행방불명", genre: "애니메이션 · 판타지", year: 2001 },
  { id: 102, emoji: "🏰🦵🔥👵🧙‍♂️", title: "하울의 움직이는 성", genre: "애니메이션 · 판타지·로맨스", year: 2004 },
  { id: 103, emoji: "🐟👧🌊🍜👦", title: "벼랑 위의 포뇨", genre: "애니메이션 · 판타지", year: 2008 },
  { id: 104, emoji: "🐺👧🌲🦌🗡️", title: "모노노케 히메", genre: "애니메이션 · 판타지·모험", year: 1997 },
  { id: 105, emoji: "☄️🔄👦👧🧶", title: "너의 이름은", genre: "애니메이션 · 로맨스·판타지", year: 2016 },
  { id: 106, emoji: "🚪🪑🐈🔑🪱", title: "스즈메의 문단속", genre: "애니메이션 · 판타지·모험", year: 2022 },
  { id: 107, emoji: "☔🙏☀️👧🌆", title: "날씨의 아이", genre: "애니메이션 · 로맨스·판타지", year: 2019 },
  { id: 108, emoji: "🚂🔥🗡️😴👹", title: "귀멸의 칼날: 무한열차편", genre: "애니메이션 · 액션·판타지", year: 2020 },
  { id: 109, emoji: "🏀🔥👦🌊⏱️", title: "더 퍼스트 슬램덩크", genre: "애니메이션 · 스포츠", year: 2022 },
  { id: 110, emoji: "🎤👯‍♀️⚔️👹🐯", title: "케이팝 데몬 헌터스", genre: "애니메이션 · 뮤지컬·액션", year: 2025 },

  // ── 할리우드·해외 영화
  { id: 111, emoji: "🚢🎨💎🧊💔", title: "타이타닉", genre: "로맨스·재난", year: 1997 },
  { id: 112, emoji: "🦟🧬🦖🚙🥤", title: "쥬라기 공원", genre: "SF·모험", year: 1993 },
  { id: 113, emoji: "⚡👓🦉🚂🏰", title: "해리 포터", genre: "판타지", year: 2001 },
  { id: 114, emoji: "💍🧙‍♂️👣🌋👁️", title: "반지의 제왕", genre: "판타지", year: 2001 },
  { id: 115, emoji: "⚔️🌌🤖👨‍👦✋", title: "스타워즈", genre: "SF", year: 1977 },
  { id: 116, emoji: "💊🕶️🐇📞💻", title: "매트릭스", genre: "SF·액션", year: 1999 },
  { id: 117, emoji: "🌽🚀🕳️⏳📚", title: "인터스텔라", genre: "SF", year: 2014 },
  { id: 118, emoji: "💤🌀🏙️🔄🚐", title: "인셉션", genre: "SF·스릴러", year: 2010 },
  { id: 119, emoji: "🦽👽🔵🌳🐉", title: "아바타", genre: "SF", year: 2009 },
  { id: 120, emoji: "🧤💎🫰⏳😭", title: "어벤져스: 엔드게임", genre: "히어로·액션", year: 2019 },
  { id: 121, emoji: "🕳️🔧🦾❤️‍🔥🚀", title: "아이언맨", genre: "히어로·액션", year: 2008 },
  { id: 122, emoji: "🕷️🤏👦🕸️🏙️", title: "스파이더맨", genre: "히어로·액션", year: 2002 },
  { id: 123, emoji: "🦇🃏🚓💥🪙", title: "다크 나이트", genre: "히어로·범죄", year: 2008 },
  { id: 124, emoji: "🔨⚡👑🌈🧔", title: "토르", genre: "히어로·판타지", year: 2011 },
  { id: 125, emoji: "🛡️💉🇺🇸🧊💪", title: "캡틴 아메리카", genre: "히어로·액션", year: 2011 },
  { id: 126, emoji: "🐆👑🌍💜🙅‍♂️", title: "블랙 팬서", genre: "히어로·액션", year: 2018 },
  { id: 127, emoji: "📼🎧🌳🦝🚀", title: "가디언즈 오브 갤럭시", genre: "히어로·SF", year: 2014 },
  { id: 128, emoji: "🚗💥👐🌀⏳", title: "닥터 스트레인지", genre: "히어로·판타지", year: 2016 },
  { id: 129, emoji: "🔴⚔️🤬🌮😂", title: "데드풀", genre: "히어로·코미디", year: 2016 },
  { id: 130, emoji: "👶🚀🌾👓🦸‍♂️", title: "슈퍼맨", genre: "히어로", year: 1978 },
  { id: 131, emoji: "👸🛡️🪢⚔️🏝️", title: "원더우먼", genre: "히어로", year: 2017 },
  { id: 132, emoji: "🔱🌊🧜‍♂️👑🦈", title: "아쿠아맨", genre: "히어로", year: 2018 },
  { id: 133, emoji: "🚗🤖🟡🔫🧊", title: "트랜스포머", genre: "SF·액션", year: 2007 },
  { id: 134, emoji: "🏴‍☠️🧭🍾💀🚢", title: "캐리비안의 해적", genre: "모험·판타지", year: 2003 },
  { id: 135, emoji: "🕶️📼💥🧗‍♂️🎭", title: "미션 임파서블", genre: "액션·첩보", year: 1996 },
  { id: 136, emoji: "🤖🕶️🏍️👦👍", title: "터미네이터 2", genre: "SF·액션", year: 1991 },
  { id: 137, emoji: "🚗⚡⏰👨‍🔬🎸", title: "백 투 더 퓨처", genre: "SF·코미디", year: 1985 },
  { id: 138, emoji: "👽🚲🌕👆📞", title: "E.T.", genre: "SF·가족", year: 1982 },
  { id: 139, emoji: "🦈🏖️😱🚤🩸", title: "죠스", genre: "스릴러", year: 1975 },
  { id: 140, emoji: "✈️🕶️🏍️🏐🇺🇸", title: "탑건", genre: "액션", year: 1986 },
  { id: 141, emoji: "👦🏠🎄🪤🦹", title: "나 홀로 집에", genre: "코미디·가족", year: 1990 },
  { id: 142, emoji: "🍫🏃‍♂️🪶🏓🦐", title: "포레스트 검프", genre: "드라마", year: 1994 },
  { id: 143, emoji: "⛓️📖🔨🖼️🌧️", title: "쇼생크 탈출", genre: "드라마", year: 1994 },
  { id: 144, emoji: "🪴🔫👧🥛🕶️", title: "레옹", genre: "액션·범죄", year: 1994 },
  { id: 145, emoji: "🎹💃🌃⭐🎷", title: "라라랜드", genre: "뮤지컬·로맨스", year: 2016 },
  { id: 146, emoji: "🚪⏪👰☔👨‍👦", title: "어바웃 타임", genre: "로맨스·판타지", year: 2013 },
  { id: 147, emoji: "📓👵👴🛶🌧️", title: "노트북", genre: "로맨스", year: 2004 },
  { id: 148, emoji: "🎸🎤🗽🎧🎧", title: "비긴 어게인", genre: "음악·드라마", year: 2013 },
  { id: 149, emoji: "🎩🎪🐘🧔‍♀️🎤", title: "위대한 쇼맨", genre: "뮤지컬", year: 2017 },
  { id: 150, emoji: "🎤👑🦷🎹🏟️", title: "보헤미안 랩소디", genre: "음악·전기", year: 2018 },
  { id: 151, emoji: "🤡🪜💃📺🔫", title: "조커", genre: "범죄·드라마", year: 2019 },
  { id: 152, emoji: "🕴️☂️👓🍺🐶", title: "킹스맨", genre: "액션·첩보", year: 2014 },
  { id: 153, emoji: "🏎️💨👨‍👩‍👧‍👦🔧🚓", title: "분노의 질주", genre: "액션", year: 2001 },
  { id: 154, emoji: "📺🎥👋🚪⛵", title: "트루먼 쇼", genre: "드라마·코미디", year: 1998 },
  { id: 155, emoji: "🍫🎫🏭🎩👦", title: "찰리와 초콜릿 공장", genre: "판타지·가족", year: 2005 },
  { id: 156, emoji: "🏛️🌙🦖🐒🔦", title: "박물관이 살아있다", genre: "코미디·판타지", year: 2006 },
  { id: 157, emoji: "👰💌👨👨👨", title: "맘마미아!", genre: "뮤지컬", year: 2008 },
  { id: 158, emoji: "👦👁️👻🧑‍⚕️💍", title: "식스 센스", genre: "스릴러·미스터리", year: 1999 },
  { id: 159, emoji: "🦍🏝️👱‍♀️🏢✈️", title: "킹콩", genre: "모험·괴수", year: 2005 },
  { id: 160, emoji: "✈️🏝️🏐📦🧔", title: "캐스트 어웨이", genre: "드라마", year: 2000 },
  { id: 161, emoji: "⚔️🏟️🐅👎👑", title: "글래디에이터", genre: "액션·사극", year: 2000 },
  { id: 162, emoji: "☄️🌍🚀👨‍👧⛏️", title: "아마겟돈", genre: "SF·재난", year: 1998 },
  { id: 163, emoji: "🌊❄️🗽📚🐺", title: "투모로우", genre: "재난", year: 2004 },
  { id: 164, emoji: "🌍💥🌊🚢🏔️", title: "2012", genre: "재난", year: 2009 },
  { id: 165, emoji: "👩‍🚀🛰️💥🌍🧯", title: "그래비티", genre: "SF·스릴러", year: 2013 },
  { id: 166, emoji: "👨‍🚀🔴🥔💩📡", title: "마션", genre: "SF", year: 2015 },
  { id: 167, emoji: "🤠🪢🐍🗿🪨", title: "인디아나 존스", genre: "모험·액션", year: 1981 },
  { id: 168, emoji: "🎲🦏🐒🌴🎮", title: "쥬만지", genre: "모험·코미디", year: 1995 },
  { id: 169, emoji: "🕴️🕴️🕶️👽🔦", title: "맨 인 블랙", genre: "SF·코미디", year: 1997 },
  { id: 170, emoji: "👻🚫🔫🚗☁️", title: "고스트버스터즈", genre: "코미디·판타지", year: 1984 },
  { id: 171, emoji: "👻🏺💑🪙😢", title: "사랑과 영혼", genre: "로맨스·판타지", year: 1990 },
  { id: 172, emoji: "👨👵🎭🧹👶", title: "미세스 다웃파이어", genre: "코미디·가족", year: 1993 },
  { id: 173, emoji: "🦖🎢🧬🏍️🌋", title: "쥬라기 월드", genre: "SF·모험", year: 2015 },
  { id: 174, emoji: "🏢🎄🔫🦶🩸", title: "다이 하드", genre: "액션", year: 1988 },
  { id: 175, emoji: "🥊🥩🏃‍♂️🪜🙌", title: "록키", genre: "스포츠·드라마", year: 1976 },
  { id: 176, emoji: "🪖🏖️💥🔍👦", title: "라이언 일병 구하기", genre: "전쟁", year: 1998 },
  { id: 177, emoji: "👨‍👦🪖🎮🚜😢", title: "인생은 아름다워", genre: "드라마", year: 1997 },
  { id: 178, emoji: "👨‍🏫📖🪑✊🍂", title: "죽은 시인의 사회", genre: "드라마", year: 1989 },
  { id: 179, emoji: "🎓👬👦🔧👶", title: "세 얼간이", genre: "코미디·드라마", year: 2009 },
  { id: 180, emoji: "👠👜👩‍💼☕📱", title: "악마는 프라다를 입는다", genre: "코미디·드라마", year: 2006 },
  { id: 181, emoji: "🎄✈️💌🪧💕", title: "러브 액츄얼리", genre: "로맨틱 코미디", year: 2003 },
  { id: 182, emoji: "👴💼👩‍💻🧦🤝", title: "인턴", genre: "코미디·드라마", year: 2015 },
  { id: 183, emoji: "🎰💰🕴️🕴️🕴️", title: "오션스 일레븐", genre: "범죄", year: 2001 },
  { id: 184, emoji: "🍞⛓️🕯️🇫🇷🚩", title: "레미제라블", genre: "뮤지컬", year: 2012 },
  { id: 185, emoji: "🎭🎹🕯️🌹👩", title: "오페라의 유령", genre: "뮤지컬·로맨스", year: 2004 },
  { id: 186, emoji: "🧬🦸‍♂️🧲🦽🔪", title: "엑스맨", genre: "히어로", year: 2000 },
  { id: 187, emoji: "🐒🧪🧠🐎🌉", title: "혹성탈출: 진화의 시작", genre: "SF", year: 2011 },
  { id: 188, emoji: "🤫👂👹👶🌽", title: "콰이어트 플레이스", genre: "공포·스릴러", year: 2018 },
  { id: 189, emoji: "☕🥄😢🪑🦌", title: "겟 아웃", genre: "공포·스릴러", year: 2017 },
  { id: 190, emoji: "🪚⛓️🚽🎭🧩", title: "쏘우", genre: "공포", year: 2004 },
  { id: 191, emoji: "🏚️👏👻✝️🪆", title: "컨저링", genre: "공포", year: 2013 },
  { id: 192, emoji: "🤡🎈⛵🌧️🕳️", title: "그것", genre: "공포", year: 2017 },
  { id: 193, emoji: "📞🔪😱🎭🍿", title: "스크림", genre: "공포", year: 1996 },
  { id: 194, emoji: "🚪❄️🦁👧🧙‍♀️", title: "나니아 연대기", genre: "판타지", year: 2005 },
  { id: 195, emoji: "🐅🚣👦🌊🐋", title: "라이프 오브 파이", genre: "모험·드라마", year: 2012 },
  { id: 196, emoji: "🏜️🪱👁️🔵🗡️", title: "듄", genre: "SF", year: 2021 },
  { id: 197, emoji: "💣⚛️👨‍🔬🎩🔥", title: "오펜하이머", genre: "전기·드라마", year: 2023 },
  { id: 198, emoji: "🩷👱‍♀️👠🏖️🌍", title: "바비", genre: "코미디·판타지", year: 2023 },
  { id: 199, emoji: "🧟‍♂️🧟‍♂️🧗🧱💉", title: "월드워Z", genre: "좀비·액션", year: 2013 },
  { id: 200, emoji: "👨🐕🏙️🧟‍♂️🔫", title: "나는 전설이다", genre: "SF·스릴러", year: 2007 },
];

// 두 페이지가 주고받는 메시지 형식:
//   { t: "q", id }  문제 출제      { t: "h", id }  힌트 하나 더 공개      { t: "a", id }  정답 공개      { t: "c" }  화면 비우기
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
    if ((m.t === "q" || m.t === "a" || m.t === "h") && window.findMovie(m.id)) return { t: m.t, id: Number(m.id) };
  } catch (e) {}
  return null;
};

// 힌트는 두 단계. 관리자가 힌트 버튼을 누를 때마다 하나씩 공개된다.
//   영화: 1) 장르  2) 개봉 연도      노래: 1) 발매 연도  2) 가수      CCM: 1) 주제(찬양팀 곡은 찬양팀)  2) 가사 한 소절
window.hintsOf = m => (m.genre === "ccm"
  ? [m.team ? { name: "찬양팀", text: `찬양팀: ${m.team}` } : { name: "주제", text: `주제: ${m.theme}` }, { name: "가사", text: `가사: "${m.line}…"` }]
  : m.type === "song"
  ? [{ name: "연도", text: `${m.year}년에 나온 노래` }, { name: "가수", text: `가수: ${m.artist}` }]
  : [{ name: "장르", text: `장르: ${m.genre}` }, { name: "연도", text: `${m.year}년 개봉` }]);

// 정답 아래 작은 글씨: 노래는 "가수 · 연도", CCM은 "분류 · 부른 사람"
window.songBy = m => (m.genre === "ccm" ? `${m.cat}${m.artist ? " · " + m.artist : ""}` : `${m.artist} · ${m.year}`);

// 현재 상태(가장 최근 문제, 힌트·정답 공개 여부)를 지난 메시지들로부터 계산.
window.reduceState = (state, msg) => {
  if (!msg) return state;
  if (msg.t === "c") return { id: null, revealed: false, hints: 0 };
  if (msg.t === "q") return { id: msg.id, revealed: false, hints: 0 };
  if (msg.t === "h" && msg.id === state.id) return { ...state, hints: Math.min((state.hints || 0) + 1, window.hintsOf(window.findMovie(state.id)).length) };
  if (msg.t === "a" && msg.id === state.id) return { ...state, revealed: true };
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

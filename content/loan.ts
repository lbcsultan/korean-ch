/** 외래어. 중국어 풀이는 Claude가 쓴 초안이며 원어민 검수가 필요하다. */

/** 중국어와의 관계. sound: 중국어도 소리로 옮긴 말, other: 중국어로는 소리가 다른 말, made: 원래 말과 모양이나 뜻이 달라진 말 */
export type LoanKind = "sound" | "other" | "made";

export interface LoanWord {
  ko: string;
  /** 원래 말 */
  src: string;
  zh: string;
  kind: LoanKind;
  note?: string;
}
export interface LoanDeck {
  id: string;
  ko: string;
  zh: string;
  words: LoanWord[];
}

const of = (kind: LoanKind) => (ko: string, src: string, zh: string, note?: string): LoanWord => ({ ko, src, zh, kind, note });
const s = of("sound");
const m = of("other");
const k = of("made");

export const LOAN_DECKS: LoanDeck[] = [
  { id: "cafe", ko: "음식과 카페", zh: "食物和咖啡馆", words: [
    s("커피", "coffee", "咖啡"), m("카페", "café（法语）", "咖啡馆"), m("주스", "juice", "果汁"), s("콜라", "cola", "可乐"), m("와인", "wine", "葡萄酒"),
    m("빵", "pão（葡萄牙语）", "面包"), m("케이크", "cake", "蛋糕"), s("초콜릿", "chocolate", "巧克力"), s("아이스크림", "ice cream", "冰淇淋"), s("샐러드", "salad", "沙拉"),
    s("샌드위치", "sandwich", "三明治"), s("햄버거", "hamburger", "汉堡"), s("피자", "pizza", "披萨"), k("치킨", "chicken", "炸鸡", "只指炸鸡。活的鸡叫“닭”，鸡肉叫“닭고기”。"), m("치즈", "cheese", "奶酪"),
    m("버터", "butter", "黄油"), m("토마토", "tomato", "西红柿"), m("바나나", "banana", "香蕉"), s("레몬", "lemon", "柠檬"), m("메뉴", "menu", "菜单"),
  ] },
  { id: "travel", ko: "교통과 여행", zh: "交通和旅行", words: [
    m("버스", "bus", "公交车"), m("택시", "taxi", "出租车"), m("트럭", "truck", "卡车"), k("오토바이", "auto + bicycle", "摩托车", "英语说 motorcycle。"), m("엘리베이터", "elevator", "电梯"),
    m("에스컬레이터", "escalator", "自动扶梯"), m("터널", "tunnel", "隧道"), m("터미널", "terminal", "客运站；航站楼"), m("호텔", "hotel", "酒店"), m("게스트하우스", "guesthouse", "民宿；客栈"),
    m("로비", "lobby", "大堂"), m("체크인", "check-in", "办理入住"), m("체크아웃", "check-out", "退房"), m("티켓", "ticket", "票"), m("투어", "tour", "游览"),
    m("가이드", "guide", "导游"), m("센터", "center", "中心"), k("핸들", "handle", "方向盘", "英语的 handle 是“把手”，方向盘是 steering wheel。"), m("브레이크", "brake", "刹车"), k("드라이브", "drive", "兜风", "指开车去玩。一般的“开车”是“운전하다”。"),
  ] },
  { id: "shop", ko: "옷과 쇼핑", zh: "衣服和购物", words: [
    m("쇼핑", "shopping", "购物"), m("마트", "mart", "超市"), k("슈퍼", "super(market)", "小超市", "只取了 supermarket 的前一半。"), k("세일", "sale", "打折", "只指降价，不指一般的“销售”。"), s("카드", "card", "卡"),
    m("포인트", "point", "积分"), m("사이즈", "size", "尺码"), m("디자인", "design", "设计"), m("브랜드", "brand", "品牌"), m("셔츠", "shirt", "衬衫"),
    s("티셔츠", "T-shirt", "T恤"), m("스커트", "skirt", "裙子"), k("원피스", "one-piece", "连衣裙", "英语说 dress。"), m("코트", "coat", "大衣"), s("재킷", "jacket", "夹克"),
    m("스웨터", "sweater", "毛衣"), m("넥타이", "necktie", "领带"), m("벨트", "belt", "腰带"), m("스카프", "scarf", "丝巾；围巾"), m("패션", "fashion", "时尚"),
  ] },
  { id: "tech", ko: "전자제품과 인터넷", zh: "电子产品和网络", words: [
    m("컴퓨터", "computer", "电脑"), k("노트북", "notebook", "笔记本电脑", "只指电脑。写字用的本子叫“공책”或“노트”。"), k("핸드폰", "hand + phone", "手机", "英语说 cell phone 或 mobile phone。"), m("스마트폰", "smartphone", "智能手机"), m("텔레비전", "television", "电视"),
    k("리모컨", "remote con(trol)", "遥控器", "取了 remote control 的一部分。"), k("에어컨", "air con(ditioner)", "空调", "取了 air conditioner 的一部分。"), m("카메라", "camera", "相机"), m("이메일", "email", "电子邮件"), m("인터넷", "internet", "互联网"),
    m("와이파이", "Wi-Fi", "无线网络"), m("앱", "app", "应用"), m("게임", "game", "游戏"), m("아이디", "ID", "账号", "指登录时用的用户名。身份证叫“신분증”。"), m("로그인", "log-in", "登录"),
    m("파일", "file", "文件"), m("프린터", "printer", "打印机"), m("마우스", "mouse", "鼠标"), m("키보드", "keyboard", "键盘"), m("메시지", "message", "信息；短信"),
  ] },
  { id: "hobby", ko: "운동과 취미", zh: "运动和爱好", words: [
    m("스포츠", "sports", "体育"), m("테니스", "tennis", "网球"), s("골프", "golf", "高尔夫"), s("요가", "yoga", "瑜伽"), k("헬스", "health", "健身", "指在健身房运动。“健康”是汉字词“건강”。"),
    s("볼링", "bowling", "保龄球"), m("스키", "ski", "滑雪"), m("스케이트", "skate", "滑冰；冰鞋"), s("마라톤", "marathon", "马拉松"), m("댄스", "dance", "舞蹈"),
    m("피아노", "piano", "钢琴"), s("기타", "guitar", "吉他"), k("드라마", "drama", "电视剧", "一般指电视剧，不指舞台上的戏剧。"), m("콘서트", "concert", "演唱会；音乐会"), s("팬", "fan", "粉丝"),
    m("뉴스", "news", "新闻"), s("유머", "humor", "幽默"), k("아르바이트", "Arbeit（德语）", "打工；兼职", "德语原来的意思是“工作”。常缩短成“알바”。"), k("파이팅", "fighting", "加油", "给人鼓劲时说。英语没有这种用法。"), m("스트레스", "stress", "压力"),
  ] },
  { id: "dessert", ko: "맛있는 음식", zh: "更多美食", words: [
    s("아메리카노", "Americano", "美式咖啡"), s("카페라테", "caffè latte（意大利语）", "拿铁"), m("디저트", "dessert", "甜点"), m("쿠키", "cookie", "曲奇饼干"), m("도넛", "doughnut", "甜甜圈"),
    m("요구르트", "yogurt", "酸奶"), m("오렌지", "orange", "橙子"), s("망고", "mango", "芒果"), m("파인애플", "pineapple", "菠萝"), s("키위", "kiwi", "奇异果"),
    m("아몬드", "almond", "杏仁"), m("스파게티", "spaghetti（意大利语）", "意大利面"), m("스테이크", "steak", "牛排"), k("돈가스", "豚カツ（日语）", "炸猪排", "来自日语，“カツ”是英语 cutlet 的缩短。"), m("소시지", "sausage", "香肠"),
    m("소스", "sauce", "酱汁"), m("케첩", "ketchup", "番茄酱"), m("수프", "soup", "（西式）汤"), m("레스토랑", "restaurant（法语）", "西餐厅"), k("뷔페", "buffet（法语）", "自助餐", "指随便拿、随便吃的餐厅。"),
  ] },
  { id: "living", ko: "집과 생활용품", zh: "家和日用品", words: [
    k("아파트", "apart(ment)", "公寓楼、小区住宅", "取了 apartment 的前一半。"), k("원룸", "one + room", "单间公寓", "英语说 studio。"), s("소파", "sofa", "沙发"), m("테이블", "table", "桌子"), m("커튼", "curtain", "窗帘"),
    m("시트", "sheet", "床单"), m("베란다", "veranda", "阳台"), k("콘센트", "concent(ric plug)", "电源插座", "英语说 outlet 或 socket。"), m("스위치", "switch", "开关"), m("배터리", "battery", "电池"),
    m("램프", "lamp", "灯"), m("샤워", "shower", "淋浴"), m("샴푸", "shampoo", "洗发水"), k("린스", "rinse", "护发素", "英语说 conditioner。"), m("티슈", "tissue", "纸巾"),
    m("컵", "cup", "杯子"), m("포크", "fork", "叉子"), m("나이프", "knife", "餐刀"), m("테이프", "tape", "胶带"), k("비닐봉지", "vinyl + 봉지", "塑料袋", "“봉지”是汉字词“封紙”。英语说 plastic bag。"),
  ] },
  { id: "study", ko: "공부와 일", zh: "学习和工作", words: [
    k("볼펜", "ball + pen", "圆珠笔", "英语说 ballpoint pen。"), k("샤프", "sharp", "自动铅笔", "来自品牌名，英语说 mechanical pencil。"), k("노트", "note", "笔记本", "写字用的本子。英语说 notebook。"), m("리포트", "report", "报告、小论文"), m("캠퍼스", "campus", "校园"),
    m("클래스", "class", "班、课"), m("퀴즈", "quiz", "小测验、智力问答"), m("테스트", "test", "测试"), k("미팅", "meeting", "会议；大学生联谊", "除了开会，也指大学生为了认识异性的集体见面。"), m("세미나", "seminar", "研讨会"),
    m("프로젝트", "project", "项目"), m("팀", "team", "团队、组"), m("아이디어", "idea", "主意"), m("스케줄", "schedule", "日程"), m("프로그램", "program", "节目；程序"),
    m("시스템", "system", "系统"), m("데이터", "data", "数据；手机流量"), m("매니저", "manager", "经理；经纪人"), k("서비스", "service", "服务；免费赠送", "在餐厅说“서비스예요”，意思是“这是送的”。"), m("인터뷰", "interview", "采访"),
  ] },
  { id: "media", ko: "방송과 인터넷 문화", zh: "影视和网络文化", words: [
    m("채널", "channel", "频道"), m("콘텐츠", "contents", "内容"), k("라이브", "live", "直播；现场演唱", "唱歌时指真唱，不是假唱。"), m("스타", "star", "明星"), m("아이돌", "idol", "偶像（歌手）"),
    m("앨범", "album", "专辑；相册"), k("뮤직비디오", "music video", "音乐短片（MV）", "韩国人也缩短成“뮤비”。"), s("블로그", "blog", "博客"), k("셀카", "sel(f) + ca(mera)", "自拍", "英语说 selfie。"), m("클릭", "click", "点击"),
    m("다운로드", "download", "下载"), m("업데이트", "update", "更新"), m("링크", "link", "链接"), m("팔로우", "follow", "关注"), m("이벤트", "event", "（促销）活动"),
    m("파티", "party", "聚会"), m("데이트", "date", "约会"), m("커플", "couple", "情侣"), s("모델", "model", "模特"), m("코미디", "comedy", "喜剧"),
  ] },
  { id: "world", ko: "나라와 도시", zh: "国家和城市", words: [
    s("아시아", "Asia", "亚洲"), s("유럽", "Europe", "欧洲"), s("아프리카", "Africa", "非洲"), s("프랑스", "France", "法国"), s("이탈리아", "Italia", "意大利"),
    s("스페인", "Spain", "西班牙"), s("러시아", "Russia", "俄罗斯"), s("캐나다", "Canada", "加拿大"), s("브라질", "Brazil", "巴西"), s("멕시코", "Mexico", "墨西哥"),
    m("베트남", "Vietnam", "越南"), s("필리핀", "Philippines", "菲律宾"), s("말레이시아", "Malaysia", "马来西亚"), s("인도네시아", "Indonesia", "印度尼西亚"), s("싱가포르", "Singapore", "新加坡"),
    s("뉴욕", "New York", "纽约"), s("런던", "London", "伦敦"), s("파리", "Paris", "巴黎"), m("도쿄", "東京（日语）", "东京"), s("베이징", "北京（汉语）", "北京"),
    s("상하이", "上海（汉语）", "上海"), s("홍콩", "Hong Kong", "香港"),
  ] },
];

export const loanId = (ko: string) => `l-${ko}`;

export interface LoanRule {
  ko: string;
  zh: string;
  text: string;
  list: { ko: string; zh: string; src: string }[];
}
const e = (ko: string, src: string, zh: string) => ({ ko, src, zh });
/** 외래어 읽는 법 */
export const LOAN_RULES: LoanRule[] = [
  { ko: "f는 ㅍ", zh: "f → ㅍ", text: "韩语没有 f 的音，用 ㅍ 代替，所以和 p 写得一样。", list: [e("커피", "coffee", "咖啡"), e("골프", "golf", "高尔夫"), e("피아노", "piano", "钢琴")] },
  { ko: "v는 ㅂ", zh: "v → ㅂ", text: "韩语没有 v 的音，用 ㅂ 代替，所以和 b 写得一样。", list: [e("텔레비전", "television", "电视"), e("드라이브", "drive", "兜风"), e("버스", "bus", "公交车")] },
  { ko: "z는 ㅈ", zh: "z → ㅈ", text: "英语的 z 音用 ㅈ 代替。", list: [e("치즈", "cheese", "奶酪"), e("사이즈", "size", "尺码"), e("퀴즈", "quiz", "智力问答")] },
  { ko: "r과 l은 ㄹ", zh: "r、l → ㄹ", text: "r 和 l 都写成 ㄹ。l 在两个元音中间时，常写成两个 ㄹ。", list: [e("카메라", "camera", "相机"), e("로비", "lobby", "大堂"), e("콜라", "cola", "可乐")] },
  { ko: "th는 ㅅ이나 ㄷ", zh: "th → ㅅ、ㄷ", text: "th 按听起来的音写成 ㅅ 或 ㄷ。", list: [e("헬스", "health", "健身"), e("스무디", "smoothie", "冰沙")] },
  { ko: "자음 사이에는 ㅡ", zh: "辅音之间加 ㅡ", text: "韩语的一个字开头只能有一个辅音，所以要加 ㅡ 分开。英语的 stress 是一个音节，韩语变成四个字。", list: [e("스트레스", "stress", "压力"), e("스포츠", "sports", "体育"), e("트럭", "truck", "卡车")] },
  { ko: "끝소리는 받침이나 ㅡ", zh: "词尾：收音或 ㅡ", text: "词尾的 p、t、k 在短元音后常写成收音 ㅂ、ㅅ、ㄱ，在长元音后常加 ㅡ。", list: [e("앱", "app", "应用"), e("티켓", "ticket", "票"), e("케이크", "cake", "蛋糕")] },
  { ko: "긴 말은 줄여요", zh: "长词常缩短", text: "太长的词常常只留下一部分。", list: [e("에어컨", "air conditioner", "空调"), e("리모컨", "remote control", "遥控器"), e("슈퍼", "supermarket", "小超市")] },
];

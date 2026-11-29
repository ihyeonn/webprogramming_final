# webprogramming_final

웹프 기말 깃허브

## 📁 프로젝트 구성

HTML, CSS, JavaScript 기반의 프론트엔드 프로젝트로, 페이지별 구조·스타일·동작을 분리하여 관리합니다.

```text
webprogramming_final/
├── 14_NAC_home.html                # 메인 페이지
├── 14_NAC_challenge.html           # 챌린지 페이지
├── 14_NAC_community.html           # 커뮤니티 페이지
├── 14_NAC_gallery-magazine.html    # 갤러리·매거진 페이지
├── 14_NAC_header.html              # 헤더
├── 14_NAC_footer.html              # 푸터
│
├── css/                           # 페이지 및 영역별 스타일
│   ├── 14_NAC_home.css
│   ├── 14_NAC_home-*.css           # 메인 페이지 영역별 스타일
│   ├── 14_NAC_challenge.css
│   ├── 14_NAC_community.css
│   ├── 14_NAC_gallery-magazine.css
│   ├── 14_NAC_header.css
│   └── 14_NAC_footer.css
│
├── js/                            # 페이지별 기능 및 이벤트 처리
│   ├── 14_NAC_home.js
│   ├── 14_NAC_home-data.js         # 메인 페이지 데이터 로딩
│   ├── 14_NAC_home-*.js            # 메인 페이지 영역별 기능
│   ├── 14_NAC_challenge.js
│   ├── 14_NAC_community.js
│   ├── 14_NAC_gallery-magazine.js
│   ├── 14_NAC_header.js
│   └── 14_NAC_footer.js
│
├── json/                          # 페이지에서 사용하는 데이터
│   ├── 14_NAC_home.json
│   ├── 14_NAC_challenge.json
│   └── 14_NAC_community.json
│
├── images/                        # 로고, 배너, 산 이미지 및 아이콘
│   └── gallery-magazine/          # 갤러리·매거진 이미지
│
└── README.md                      # 프로젝트 소개 및 안내
```

- **HTML**: 페이지 구조와 콘텐츠 구성
- **CSS**: 페이지별 디자인과 메인 페이지의 영역별 스타일 관리
- **JavaScript**: 데이터 로딩, 사용자 입력 및 화면 동작 처리
- **JSON**: 메인·챌린지·커뮤니티 페이지에 필요한 데이터 관리
- **localStorage**: 챌린지 기록, 커뮤니티 게시글 및 사용자 활동 정보를 브라우저에 저장

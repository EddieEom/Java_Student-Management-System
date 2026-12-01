# 학생·과목 학사정보시스템

학교 수업에서 학생 정보를 입력하고 SQL Server에 저장하는 Spring MVC 애플리케이션을 만들었습니다. 이후 과목명과 담당교수를 관리하는 **Course 모듈**에 같은 구조를 적용했습니다. 담당교수가 맡은 과목을 찾고, 조회 결과를 정렬하고, 목록에서 바로 수정하거나 삭제할 수 있는 학사 관리 화면으로 확장했습니다.

**엄유준 · 한국폴리텍대학 부산캠퍼스 소프트웨어융합과**

Java 21 · Spring Boot · Thymeleaf · Spring Data JPA · SQL Server · Spring Security · springdoc-openapi

![과목 관리 화면. 과목명·담당교수 검색 조건 아래에 과목별 수정·삭제 버튼이 표시된다.](docs/screenshots/erp-courses.webp)

## 학생 관리에서 과목 관리로

수업의 학생 예제에서 익힌 것은 요청이 화면에서 DB까지 전달되는 흐름이었습니다. 과목 관리로 확장할 때는 웹 화면과 REST API 양쪽에서 같은 과목을 다룬다는 점에 주목했습니다. 웹 컨트롤러는 폼 입력을 받고 저장 후 목록으로 이동합니다. API 컨트롤러는 JSON을 받고 등록 시 생성된 과목과 HTTP `201`을 반환합니다. 두 컨트롤러 모두 저장과 수정은 `CourseService`에 맡깁니다.

예를 들어 담당교수를 수정하면 서비스가 ID로 과목을 조회한 뒤 엔티티의 필드를 변경합니다. 이 메서드에는 별도의 `save()` 호출이 없습니다. 트랜잭션이 끝날 때 JPA의 변경 감지로 수정 내용이 반영됩니다. [MVC 컨트롤러](src/main/java/kr/ac/kopo/backendintro/controller/CourseController.java) · [REST 컨트롤러](src/main/java/kr/ac/kopo/backendintro/controller/CourseApiController.java) · [CourseService](src/main/java/kr/ac/kopo/backendintro/service/CourseService.java)

### 검색 결과를 정렬하고 페이지로 나누기

| 목록 | 검색 조건 | 정렬 기준 | 페이지 |
| --- | --- | --- | --- |
| 학생 | 이름·학과 부분 일치 | ID, 이름, 학과, 학년 | 기본 5명, 요청에서 크기 지정 가능 |
| 과목 | 과목명·담당교수 부분 일치 | ID, 과목명, 담당교수 | 5과목씩 표시 |

과목명에 `Java`만 입력하면 과목명으로 조회하고, 담당교수도 입력하면 **두 조건을 모두 만족하는 과목**을 조회합니다. 선택한 정렬 기준과 방향을 `PageRequest`에 담아 DB에서 정렬된 결과 중 필요한 페이지를 가져옵니다. 다음 페이지 링크에도 검색어와 정렬 조건을 전달해 같은 결과 집합을 이어서 볼 수 있습니다. [과목 검색 메서드](src/main/java/kr/ac/kopo/backendintro/repository/CourseRepository.java) · [목록과 페이지 링크](src/main/resources/templates/courses.html)

![학생 목록. 조회 결과 12명을 페이지당 5명씩 나누고 세 페이지 사이를 이동한다.](docs/screenshots/erp-students.webp)

## Spring Security와 Swagger UI

Spring Security 실습을 바탕으로 웹 화면과 REST API의 인증을 분리했습니다. 같은 브라우저에서 사용해도 **화면에 로그인하는 것과 API 호출 권한을 증명하는 것은 별개의 단계**입니다.

| 접근 대상 | 인증 흐름 |
| --- | --- |
| 학생·과목 MVC 화면 | 로그인 폼에서 인증하면 서버가 세션을 유지하고 브라우저는 `JSESSIONID` 쿠키를 보냅니다. |
| `/api/students`, `/api/courses` | `/api/**` 전용 필터 체인은 `STATELESS`로 동작합니다. 요청마다 `X-API-Key`를 검사하고 누락되거나 틀리면 `401`을 반환합니다. |
| Swagger UI | 웹 로그인 후 문서를 열고 **Authorize**에 애플리케이션 API 키를 입력합니다. 이후 Swagger UI에서 보내는 API 요청에 같은 인증 헤더가 붙습니다. |

Swagger UI에는 학생·과목별 목록, 상세, 등록, 수정, 삭제를 나누어 표시했습니다. 예를 들어 과목 하나를 등록한 뒤 응답의 ID로 상세 조회를 호출하면, 등록과 조회의 요청 본문 및 응답 상태 차이를 문서에서 확인할 수 있습니다. [인증 체인](src/main/java/kr/ac/kopo/backendintro/config/SecurityConfig.java) · [API 키 필터](src/main/java/kr/ac/kopo/backendintro/security/ApiKeyAuthenticationFilter.java) · [OpenAPI 설정](src/main/java/kr/ac/kopo/backendintro/config/OpenApiConfig.java)

![Swagger UI의 Authorize 버튼과 과목·학생별 REST API 목록](docs/screenshots/erp-swagger.webp)

<details>
<summary>학사정보시스템 로그인 화면</summary>

![학사정보시스템의 아이디·비밀번호 입력 화면](docs/screenshots/erp-login.webp)

</details>

## 같은 학생 데이터를 JavaScript에서 다루기

전용 프런트엔드는 `fetch()` 요청에 API 키를 담아 학생 정보를 조회합니다. 응답의 `content`로 표를 만들고, 페이지 번호와 전체 페이지 수로 이전·다음 버튼을 제어합니다. 등록과 수정은 같은 입력 폼을 사용하되, 수정할 학생을 선택하면 해당 ID로 `PUT` 요청을 보냅니다. [학생 API 화면](src/main/resources/static/fetch-demo.html) · [요청·응답 처리 코드](src/main/resources/static/student-api.js)

![학생 API 관리 화면. 마스킹된 키로 목록을 조회한 결과와 수정·삭제 작업이 표시된다.](docs/screenshots/erp-student-api.webp)

## AI를 어떻게 활용했는가

- **요구사항과 코드 대조** — 학생·과목 CRUD, MVC와 REST 서비스 공유, 두 인증 방식, Swagger UI, 전용 프런트엔드를 확인 대상으로 정했습니다. AI에 강의 자료와 저장소를 대조하도록 요청하고, 설명의 근거가 되는 컨트롤러·필터·화면 경로를 확인했습니다.
- **화면 사용성 개선** — 직접 과목 목록을 열어 보니 관리 열에 수정만 보였습니다. 상세 화면에는 삭제 기능이 있었지만 목록에서 바로 실행하기 어려웠습니다. 이 차이를 캡처로 전달했고, AI가 기존 삭제 경로와 확인창을 재사용해 목록에 버튼을 추가했습니다. 이후 학생·과목·API 화면의 메뉴와 표, 입력 라벨을 학사 ERP 형식으로 통일하는 작업에도 AI를 활용했습니다. [목록 삭제 버튼 변경](https://github.com/EddieEom/Java_Student-Management-System/commit/068cd2477ff78e1dfcb0aee3ac22d742e755b465) · [공통 UI 변경](https://github.com/EddieEom/Java_Student-Management-System/commit/4974ddf5aecf229b561a15050170b6fa79a82800)
- **실행 오류 진단** — 강의 중 시도한 Spring AI 연동을 걷어낸 뒤에도 로컬 서버에서 OpenAI 인증 오류가 발생했습니다. 실행 로그를 AI와 검토해 IntelliJ 실행 경로에 OpenAI JAR가 포함된 사실을 찾았고, 직접 Maven 의존성 조회 명령을 실행해 Spring AI 항목이 없음을 확인했습니다. 같은 프로젝트라도 IDE가 실행한 라이브러리 목록과 Maven의 조회 결과를 구분해야 원인을 좁힐 수 있었습니다.

## 로컬 실행과 확인 자료

1. JDK 21과 SQL Server를 준비하고 데이터베이스 `BackendIntroDB`를 생성합니다.
2. 실행 환경에 `DB_USERNAME`, `DB_PASSWORD`, `APP_API_KEY`를 설정합니다. DB 주소가 기본값과 다르면 `DB_URL`도 지정합니다. [환경변수 예시](.env.example)
3. Windows PowerShell에서 `.\mvnw.cmd spring-boot:run`을 실행합니다. macOS·Linux에서는 `sh mvnw spring-boot:run`을 사용합니다.
4. `http://localhost:8080/login`에서 실습용 웹 계정으로 로그인합니다. 학생은 `/students`, 과목은 `/courses`, API 클라이언트는 `/fetch-demo.html`, Swagger UI는 `/swagger-ui/index.html`에서 확인합니다.

위 이미지는 로컬 실행 화면입니다. 10주차 HTTP 검증 32건은 인메모리 저장소로 수행한 당시의 기록입니다. 현재 인증 설정에서 Postman 요청을 다시 실행할 때는 `X-API-Key` 헤더를 추가합니다. [HTTP 검증 기록](docs/week10-http-smoke-results.json) · [Postman 요청 모음](postman/Week10-REST-CRUD.postman_collection.json) · [강의 요구사항 대조 기록](docs/pdf-requirements-review.md)

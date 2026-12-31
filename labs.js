import { lessons } from "./lessons.js";
const data = {
  rbac: [
    "dev 팀의 Pod 조회 권한 검증",
    "실습 전용 Kubernetes 클러스터와 kubectl, 그룹 및 사용자 impersonate 권한이 필요합니다. dev 네임스페이스가 이미 있다면 다른 클러스터를 사용하세요. 아래 개념 예제는 따로 실행하지 않아도 됩니다.",
    [
      [
        "실습 공간 만들기",
        "kubectl config current-context\nkubectl get namespace dev\n# dev가 NotFound이고 컨텍스트가 맞을 때만 실행\nkubectl create namespace dev",
        "current-context는 명령이 향하는 클러스터 설정입니다. 네임스페이스로 이번 실습의 리소스를 격리합니다.",
        "namespace/dev created",
      ],
      [
        "역할과 그룹 연결",
        "kubectl apply -f - <<'YAML'\n{{code}}\nYAML",
        "-f - 는 표준 입력의 두 YAML 문서를 읽습니다. 빈 apiGroups는 코어 API를 가리킵니다. subjects.name의 dev는 그룹 이름이고 metadata.namespace의 dev는 적용 범위입니다. roleRef.name이 Role과 같아야 합니다.",
        "role.rbac.authorization.k8s.io/pod-reader created\nrolebinding.rbac.authorization.k8s.io/dev-read created",
      ],
      [
        "같은 사용자로 두 동작 비교",
        "kubectl auth can-i list pods -n dev --as=mina --as-group=dev\nkubectl auth can-i delete pods -n dev --as=mina --as-group=dev",
        "--as와 --as-group으로 요청 주체를 지정해 실제 삭제 없이 권한만 묻습니다. 두 번째 명령의 종료 코드 1은 의도한 거부입니다.",
        "yes\nno",
      ],
    ],
    [
      [
        "cannot impersonate users",
        "현재 계정이 다른 사용자로 권한을 검사할 수 없습니다. 실습 관리자에게 검사를 요청하거나 다음 단원의 실제 개발자 프로필에서 --as와 --as-group을 빼고 검사하세요.",
      ],
      [
        "list도 no로 표시됨",
        "kubectl get rolebinding dev-read -n dev -o yaml로 subjects의 대소문자와 roleRef를 확인하고 kubectl describe role pod-reader -n dev에서 pods와 list를 확인하세요.",
      ],
    ],
    "다음 EKS 단원까지 진행한다면 dev를 유지하세요. 실습이 끝나면 이번에 만든 리소스만 지웁니다. 네임스페이스는 비어 있는지 확인 후 별도로 삭제하세요.",
    "kubectl delete rolebinding dev-read -n dev\nkubectl delete role pod-reader -n dev",
  ],
  eks: [
    "IAM 역할로 개발팀 권한 확인",
    "기본 단원의 dev 바인딩이 있는 실습 EKS, AWS CLI v2, kubectl이 필요합니다. admin과 developer는 미리 인증한 AWS 프로필입니다. 개발자 역할에는 eks:DescribeCluster가 필요합니다. 아래 리전, 이름, IAM 역할 ARN을 바꾸세요.",
    [
      [
        "계정과 인증 모드 확인",
        'export AWS_REGION=ap-northeast-2 CLUSTER=my-lab\nROLE_ARN=arn:aws:iam::123456789012:role/LabDeveloper\naws sts get-caller-identity --profile developer --query Arn\naws eks describe-cluster --profile admin --name "$CLUSTER" --query cluster.accessConfig.authenticationMode\naws eks list-access-entries --profile admin --cluster-name "$CLUSTER"',
        "첫 출력의 assumed-role은 현재 세션입니다. 등록에는 경로까지 포함한 영구 IAM 역할 ARN을 사용하세요. 목록에 이미 있는 역할은 변경하지 마세요.",
        "…:assumed-role/LabDeveloper/…\nAPI 또는 API_AND_CONFIG_MAP\n목록에 실습 역할 없음",
      ],
      [
        "새 역할 등록",
        'aws eks create-access-entry --profile admin --cluster-name "$CLUSTER" --principal-arn "$ROLE_ARN" --type STANDARD --kubernetes-groups dev --query accessEntry.kubernetesGroups',
        "STANDARD는 사용자용 항목입니다. EKS가 dev 그룹을 전달하고 이전 실습의 RoleBinding이 실제 권한을 부여합니다. 반영까지 잠시 기다리세요.",
        '["dev"]',
      ],
      [
        "별도 kubeconfig로 비교",
        'LAB_CONFIG=$(mktemp)\naws eks update-kubeconfig --profile developer --name "$CLUSTER" --kubeconfig "$LAB_CONFIG"\nkubectl --kubeconfig "$LAB_CONFIG" auth can-i list pods -n dev\nkubectl --kubeconfig "$LAB_CONFIG" auth can-i delete pods -n dev',
        "임시 파일로 관리자 컨텍스트와 분리합니다. 개발자 프로필에 다른 권한이 없다면 조회만 허용됩니다. 결과가 no이면 종료 코드는 1입니다.",
        "Added new context …\nyes\nno",
      ],
    ],
    [
      [
        "InvalidRequestException",
        "인증 모드가 CONFIG_MAP뿐이면 중단하세요. 인증 모드 전환은 되돌리는 데 제한이 있으므로 API가 활성화된 실습 클러스터를 사용하세요.",
      ],
      [
        "Unauthorized 또는 예상과 다른 yes",
        "Unauthorized면 developer 프로필의 세션 만료와 등록한 역할 경로를 확인하세요. 삭제까지 yes면 list-associated-access-policies와 ClusterRoleBinding의 추가 허용을 확인하세요.",
      ],
    ],
    "관리자 프로필로 이번에 등록한 항목만 제거합니다. 임시 파일도 지운 뒤 앞 단원의 정리를 진행하세요.",
    'aws eks delete-access-entry --profile admin --cluster-name "$CLUSTER" --principal-arn "$ROLE_ARN"\nrm -f -- "$LAB_CONFIG"',
  ],
  spring: [
    "HTTP 401과 403을 직접 비교하기",
    "JDK 21, curl, unzip을 준비하세요. 빈 작업 폴더에서 실행합니다. 계정은 로컬 실습용이며 서버는 루프백으로만 엽니다.",
    [
      [
        "Maven 프로젝트 생성",
        "curl -fsSL 'https://start.spring.io/starter.zip?type=maven-project&language=java&javaVersion=21&dependencies=web,security&packageName=lab.demo&name=Demo' -o demo.zip\nunzip -q demo.zip -d demo\ncd demo\nls src/main/java/lab/demo",
        "Spring Initializr가 Web과 Security 의존성, Maven Wrapper를 만듭니다. 기본 애플리케이션과 같은 패키지에 아래 클래스를 두면 컴포넌트 검색 대상이 됩니다.",
        "DemoApplication.java",
      ],
      [
        "보안 설정과 서비스 작성",
        'cat > src/main/java/lab/demo/Orders.java <<\'JAVA\'\npackage lab.demo;\nimport org.springframework.context.annotation.*;\nimport org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;\nimport org.springframework.security.config.annotation.web.builders.HttpSecurity;\nimport org.springframework.security.config.Customizer;\nimport org.springframework.security.core.userdetails.User;\nimport org.springframework.security.provisioning.InMemoryUserDetailsManager;\nimport org.springframework.security.web.SecurityFilterChain;\nimport org.springframework.security.access.prepost.PreAuthorize;\nimport org.springframework.stereotype.Service;\nimport org.springframework.web.bind.annotation.*;\n\n@Configuration\n@EnableMethodSecurity\nclass Rules {\n  @Bean SecurityFilterChain web(HttpSecurity http) throws Exception {\n    return http.authorizeHttpRequests(a -> a.anyRequest().authenticated())\n      .httpBasic(Customizer.withDefaults()).build();\n  }\n  @Bean InMemoryUserDetailsManager users() {\n    return new InMemoryUserDetailsManager(\n      User.withUsername("mina").password("{noop}lab").roles("USER").build(),\n      User.withUsername("guest").password("{noop}lab").roles("GUEST").build());\n  }\n}\n@Service\nclass Orders {\n  @PreAuthorize("hasRole(\'USER\')")\n  public String read() { return "order-42"; }\n}\n@RestController\nclass OrdersApi {\n  private final Orders orders;\n  OrdersApi(Orders orders) { this.orders = orders; }\n  @GetMapping("/orders") public String list() { return orders.read(); }\n}\nJAVA\nSERVER_ADDRESS=127.0.0.1 sh mvnw spring-boot:run',
        "필터는 인증된 두 사용자를 모두 통과시킵니다. 컨트롤러가 주입받은 Orders 프록시가 ROLE_USER를 검사합니다. {noop}은 비교를 단순화한 평문 설정으로 실제 서비스에 사용하지 마세요. 이 실습은 고정 응답으로 역할 검사만 분리합니다.",
        "Started DemoApplication … (서버가 계속 실행됨)",
      ],
      [
        "두 번째 터미널에서 요청",
        'url=http://127.0.0.1:8080/orders\ncurl -s -o /dev/null -w \'%{http_code}\\n\' "$url"\ncurl -s -o /dev/null -w \'%{http_code}\\n\' -u guest:lab "$url"\ncurl -i -u mina:lab "$url"',
        "-u는 Basic 인증을 추가합니다. -o와 -w로 본문을 숨기고 상태만 비교합니다. 마지막 -i는 헤더와 본문 모두 출력합니다.",
        "401 → 인증 정보 없음\n403 → 로그인했지만 USER 권한 없음\nHTTP/1.1 200 … order-42",
      ],
    ],
    [
      [
        "guest도 200을 받음",
        "@EnableMethodSecurity가 검색되는 설정 클래스에 있는지 확인하세요. new Orders()나 this.read() 대신 주입된 서비스 빈을 호출하세요.",
      ],
      [
        "Port 8080 was already in use",
        "실행 명령 앞에 SERVER_PORT=18080을 추가하고 두 번째 터미널의 URL도 18080으로 변경하세요.",
      ],
    ],
    "첫 터미널에서 Ctrl+C로 종료합니다. 다시 요청했을 때 연결이 종료되었는지 확인하세요.",
    "curl -i http://127.0.0.1:8080/orders",
  ],
  supabase: [
    "익명 사용자 두 명의 노트 격리",
    "새 Supabase 실습 프로젝트의 Authentication 설정에서 Anonymous Sign-Ins를 켜세요. Node.js 22 이상과 publishable 키를 사용합니다. CAPTCHA를 요구하는 프로젝트에서는 웹 클라이언트의 유효한 captchaToken이 추가로 필요합니다.",
    [
      [
        "SQL Editor에서 전용 테이블 만들기",
        "create table public.lab_notes (\n  owner_id uuid not null default auth.uid(),\n  body text not null\n);\nalter table public.lab_notes enable row level security;\nrevoke all on public.lab_notes from anon, authenticated;\ngrant select, insert on public.lab_notes to authenticated;\ncreate policy lab_read on public.lab_notes for select\n  to authenticated using (owner_id = (select auth.uid()));\ncreate policy lab_write on public.lab_notes for insert\n  to authenticated with check (owner_id = (select auth.uid()));",
        "권한 부여로 SELECT와 INSERT만 엽니다. default가 로그인 사용자의 ID를 채우고 WITH CHECK가 새 행의 소유자를, USING이 조회할 행을 제한합니다.",
        "Success. No rows returned",
      ],
      [
        "터미널에서 독립 세션 준비",
        "mkdir notes-lab && cd notes-lab\nnpm init -y\nnpm install @supabase/supabase-js@2\nexport SUPABASE_URL='https://프로젝트ID.supabase.co'\nexport SUPABASE_KEY='sb_publishable_여기에입력'",
        "프로젝트 Connect 화면의 URL과 공개 키로 바꿉니다. 서버용 secret과 service_role은 사용하지 마세요. export한 값은 같은 셸에서 Node가 읽습니다.",
        "패키지 설치 완료. export는 출력 없음",
      ],
      [
        "두 사용자로 같은 테이블 읽기",
        "cat > check.mjs <<'JS'\nimport { createClient } from '@supabase/supabase-js'\nasync function login() {\n  const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY,\n    { auth: { persistSession:false, autoRefreshToken:false } })\n  const {data,error} = await db.auth.signInAnonymously()\n  if (error) throw error\n  console.log(data.user.id, data.user.is_anonymous)\n  return db\n}\nconst a = await login()\nconst b = await login()\nawait a.from('lab_notes').insert({body:'hello'}).throwOnError()\nfor (const db of [a,b]) {\n  const {data} = await db.from('lab_notes').select('body').throwOnError()\n  console.log(data)\n  await db.auth.signOut()\n}\nJS\nnode check.mjs",
        "두 클라이언트가 세션을 공유하지 않도록 메모리만 사용합니다. A만 쓰고 B도 같은 조회를 보냅니다. 출력된 두 ID는 정리할 때 사용하세요. 토큰은 출력하지 않습니다.",
        "<서로 다른 UUID> true (두 번)\n[ { body: 'hello' } ]\n[]",
      ],
    ],
    [
      [
        "Anonymous sign-ins are disabled",
        "Authentication의 익명 로그인 옵션과 프로젝트 URL을 확인하세요. 429이면 요청 제한이 풀릴 때까지 기다리세요.",
      ],
      [
        "42501 또는 다른 사용자 행 노출",
        "42501은 authenticated의 GRANT와 INSERT 정책을 확인하세요. B가 행을 읽으면 RLS 활성화 여부, 다른 SELECT 정책, 사용한 키 종류를 확인하세요.",
      ],
    ],
    "SQL Editor에서 실습 테이블을 삭제합니다. 로그아웃만으로 사용자가 삭제되지는 않습니다. Authentication → Users에서 위 두 ID만 삭제하고 실습 전 설정으로 복원하세요.",
    "drop table public.lab_notes;",
  ],
  lambda: [
    "Lambda 이벤트로 접근 분기 테스트",
    "Node.js 22 이상과 빈 디렉터리를 준비하세요. 로컬에서는 API Gateway가 검증을 끝냈다고 가정한 모의 이벤트를 사용합니다. 실제 서명 검증은 마지막 선택 단계에서 확인합니다.",
    [
      [
        "실행 가능한 핸들러 저장",
        "cat > index.mjs <<'JS'\nasync function findByIdAndOwner(id, owner) {\n  return [{id:'42',owner:'mina',body:'private'}]\n    .find(n => n.id === id && n.owner === owner)\n}\n{{code}}\nJS\nnode --check index.mjs",
        "기존 예제에 메모리 저장소를 추가합니다. id와 owner가 모두 일치해야 행을 반환합니다. optional chaining은 인증 정보가 비어 있어도 예외 대신 401로 처리하게 합니다.",
        "문법 오류가 없으면 출력 없이 종료",
      ],
      [
        "다섯 가지 이벤트로 테스트",
        "cat > test.mjs <<'JS'\nimport {handler} from './index.mjs'\nimport assert from 'node:assert/strict'\nfor (const [claims,want] of [\n  [{},401],\n  [{sub:'mina'},403],\n  [{sub:'mina',is_anonymous:'true'},403],\n  [{sub:'jun',is_anonymous:'false'},404],\n  [{sub:'mina',is_anonymous:'false'},200]\n]) {\n  const res = await handler({pathParameters:{id:'42'},\n    requestContext:{authorizer:{jwt:{claims}}}})\n  console.log(res.statusCode)\n  assert.equal(res.statusCode,want)\n}\nJS\nnode test.mjs",
        "sub가 없으면 인증 실패, 익명 여부가 누락되거나 true면 거부합니다. 다른 소유자에게는 존재 여부가 드러나지 않도록 404를 반환합니다. assert가 기대값과 다르면 실행이 실패합니다.",
        "401\n403\n403\n404\n200",
      ],
      [
        "선택 · 실제 HTTP API에서 인증 확인",
        "API='https://실습API주소'\ncurl -i \"$API/notes/42\"\nread -rs -p '액세스 토큰 입력: ' TOKEN\nprintf 'Authorization: Bearer %s\\n' \"$TOKEN\" | curl -i -H @- \"$API/notes/42\"\nunset TOKEN",
        "기존 실습 HTTP API에 위 index.handler를 payload 2.0으로 연결하세요. GET /notes/{id}에 JWT Authorizer의 issuer와 audience를 발급자 설정에 맞추고 notes:read를 요구한 뒤 스테이지에 배포합니다. RSA 서명 액세스 토큰을 사용하세요. -H @-는 표준 입력으로 헤더를 전달합니다.",
        "첫 요청 401. 유효한 스코프와 is_anonymous=false라면 sub가 mina일 때 200, 다른 ID면 404",
      ],
    ],
    [
      [
        "401 Unauthorized",
        "Bearer 형식, 만료 시각, issuer의 끝 슬래시와 audience를 확인하세요. 로컬 테스트는 실제 JWT 검증을 대신하지 않습니다.",
      ],
      [
        "403 또는 claims가 비어 있음",
        "경로의 notes:read 스코프와 발급자의 is_anonymous 제공 여부를 구분하세요. Lambda에서 requestContext.authorizer.jwt가 없으면 HTTP API payload 2.0과 경로의 Authorizer 연결을 확인하세요.",
      ],
    ],
    "로컬 테스트는 AWS 리소스를 만들지 않습니다. 선택 단계에서 변경한 실습 경로는 이전 통합 설정으로 복원하세요. 아래 명령은 현재 디렉터리의 두 실습 파일만 확인 후 삭제합니다.",
    "rm -i index.mjs test.mjs",
  ],
  helm: [
    "차트의 설정이 YAML이 되는 과정",
    "Helm 3 또는 4와 인터넷 연결이 필요합니다. 빈 폴더에서 진행합니다. 이 단원에서는 클러스터에 설치하지 않습니다. 이후 컨트롤러 실습은 AWS 공식 예시인 3.6.3 조합을 사용합니다.",
    [
      [
        "저장소와 차트 버전 확인",
        "helm version --short\nhelm repo add eks https://aws.github.io/eks-charts\nhelm repo update eks\nhelm search repo eks/aws-load-balancer-controller --versions | head",
        "repo add는 저장소 별칭과 URL을 등록하고 update는 로컬 색인을 갱신합니다. CHART VERSION과 APP VERSION 열을 구분하세요. head에는 최신 항목 일부만 표시됩니다.",
        "v3… 또는 v4…\nNAME  CHART VERSION  APP VERSION …",
      ],
      [
        "기본 설정 파일 확인",
        'export CHART_VERSION=3.6.3\nCHART=eks/aws-load-balancer-controller\nhelm show chart "$CHART" --version "$CHART_VERSION"\nhelm show values "$CHART" --version "$CHART_VERSION" > defaults.yaml\ngrep -A 7 \'^serviceAccount:\' defaults.yaml',
        "--version이 특정 차트를 고정합니다. >는 기존 파일을 덮어쓰므로 빈 폴더에서 실행하세요. create와 name은 차트가 계정을 직접 생성할지 결정합니다.",
        "version: 3.6.3\nserviceAccount: 아래에 create: true",
      ],
      [
        "설정을 덮어쓰고 렌더링",
        "printf 'clusterName: sample\\n' > lab-values.yaml\nhelm template lab \"$CHART\" --version \"$CHART_VERSION\" -n kube-system -f lab-values.yaml --set clusterName=my-lab --set serviceAccount.create=false --set serviceAccount.name=aws-load-balancer-controller > rendered.yaml\ngrep -E 'cluster-name=|serviceAccountName:' rendered.yaml",
        "lab은 릴리스 이름입니다. -f의 sample보다 --set 값이 우선합니다. template은 설치하지 않고 결과를 출력합니다. 계정 이름이 기존 IRSA 계정과 일치해야 합니다.",
        "--cluster-name=my-lab\nserviceAccountName: aws-load-balancer-controller",
      ],
    ],
    [
      [
        "repository name already exists",
        "helm repo list에서 eks의 URL을 확인합니다. 다른 저장소라면 새 별칭을 사용하고 이후 모든 차트 경로의 eks/도 맞추세요.",
      ],
      [
        "chart version not found",
        "helm repo update eks 후 helm search repo eks/aws-load-balancer-controller --versions에서 지원 버전을 확인하세요. 다른 버전이면 다음 단원의 IAM 정책 버전도 함께 변경하세요.",
      ],
    ],
    "다음 단원을 위해 eks 저장소는 유지합니다. 이번에 생성한 파일만 확인하며 지우세요.",
    "rm -i defaults.yaml lab-values.yaml rendered.yaml",
  ],
  irsa: [
    "컨트롤러 전용 IAM 역할 연결",
    "기존 일반 EKS 실습 클러스터와 관리자용 AWS CLI v2, eksctl, kubectl, curl을 준비하세요. IAM·CloudFormation을 변경합니다. Auto Mode 또는 기존 컨트롤러가 있는 환경에서는 실행하지 마세요. 이후 두 단원도 같은 셸에서 진행합니다.",
    [
      [
        "계정과 대상 확인",
        'export CLUSTER=my-lab AWS_REGION=ap-northeast-2\nexport REGION="$AWS_REGION" CHART_VERSION=3.6.3\nexport R=aws-load-balancer-controller\naws sts get-caller-identity\naws eks update-kubeconfig --name "$CLUSTER"\nkubectl config current-context\nkubectl -n kube-system get sa "$R"\naws eks describe-cluster --name "$CLUSTER" --query cluster.identity.oidc.issuer',
        "이름과 리전을 바꾸세요. update-kubeconfig는 현재 컨텍스트를 바꿉니다. 계정과 클러스터가 맞고 전용 서비스 계정이 없을 때만 진행합니다. OIDC 발급자 URL을 IAM의 ID 공급자 목록과 비교하세요.",
        "실습 계정 ID와 클러스터 ARN\n서비스 계정 NotFound\nhttps://oidc.eks.…",
      ],
      [
        "버전에 맞는 IAM 정책 검토",
        'curl -fsSL "https://raw.githubusercontent.com/kubernetes-sigs/aws-load-balancer-controller/v$CHART_VERSION/docs/install/iam_policy.json" -o iam_policy.json\ncat iam_policy.json',
        "-f는 HTTP 오류가 나면 실패로 처리합니다. 일반 AWS 파티션 기준입니다. 파일의 Action, Resource, Condition을 검토하고 실습 계정에서 허용할 범위인지 확인하세요.",
        "Statement 배열과 elasticloadbalancing 관련 권한",
      ],
      [
        "정책과 서비스 계정 생성",
        'export POLICY_ARN=$(aws iam create-policy --policy-name "LabALB-$CLUSTER" --policy-document file://iam_policy.json --query Policy.Arn --output text)\necho "$POLICY_ARN"\n# IAM에 이 클러스터의 공급자가 아직 없는 경우에만 실행\neksctl utils associate-iam-oidc-provider --cluster "$CLUSTER" --approve\neksctl create iamserviceaccount --cluster "$CLUSTER" --namespace kube-system --name "$R" --attach-policy-arn "${POLICY_ARN:?정책 ARN 확인}" --approve',
        "--query와 --output text는 생성된 정책의 ARN만 추출합니다. --approve는 실제 변경을 적용합니다. eksctl이 서비스 계정과 IAM 역할의 신뢰 관계를 설정합니다. 정책 생성이 실패하면 중단하세요.",
        "arn:aws:iam::…:policy/LabALB-…\nCloudFormation 스택 생성과 서비스 계정 생성 완료",
      ],
      [
        "연결된 역할 확인",
        'kubectl -n kube-system get sa "$R" -o yaml\neksctl get iamserviceaccount --cluster "$CLUSTER" --namespace kube-system',
        "metadata.annotations의 역할 ARN을 두 번째 명령의 ROLE ARN과 비교합니다. 정책 ARN과 역할 ARN은 서로 다릅니다.",
        "eks.amazonaws.com/role-arn: arn:aws:iam::…:role/…",
      ],
    ],
    [
      [
        "EntityAlreadyExists",
        "이름이 같은 IAM 정책이 있습니다. 기존 정책을 덮어쓰지 말고 실습 전용 이름을 새로 정해 생성하고 반환된 ARN을 사용하세요.",
      ],
      [
        "InvalidIdentityToken / AssumeRoleWithWebIdentity 거부",
        "IAM 공급자의 issuer와 클러스터 URL, 역할 신뢰 조건의 aud=sts.amazonaws.com 및 sub=system:serviceaccount:kube-system:aws-load-balancer-controller를 확인하세요.",
      ],
    ],
    "ALB와 컨트롤러를 먼저 정리한 뒤 이번에 만든 서비스 계정과 정책만 제거합니다. 다른 워크로드가 사용할 수 있는 OIDC 공급자는 자동으로 삭제하지 않습니다. 스택 삭제가 끝나고 IAM 역할에서 정책이 분리된 뒤 두 번째 명령을 실행하세요.",
    'eksctl delete iamserviceaccount --cluster "$CLUSTER" --namespace kube-system --name "$R"\n# 스택 삭제 완료 후\naws iam delete-policy --policy-arn "${POLICY_ARN:?정책 ARN 확인}"',
  ],
  controller: [
    "컨트롤러 설치와 준비 상태 판독",
    "앞 두 단원에서 등록한 eks 차트 저장소와 IRSA 계정이 필요합니다. 실습 전용 일반 EKS에서만 신규 설치합니다. 기존 릴리스나 동일한 컨트롤러가 있으면 중단하세요.",
    [
      [
        "환경과 중복 설치 확인",
        'export R=aws-load-balancer-controller CHART_VERSION=3.6.3\nexport REGION="${AWS_REGION:?리전 설정}"\nVPC_ID=$(aws eks describe-cluster --name "${CLUSTER:?클러스터 설정}" --query cluster.resourcesVpcConfig.vpcId --output text)\necho "$VPC_ID"\nkubectl config current-context\nkubectl -n kube-system get sa "$R"\nkubectl get deploy -A | grep load-balancer\nhelm list -A --filter "$R"',
        "VPC ID를 EKS에서 직접 읽습니다. 현재 컨텍스트가 같은 클러스터인지 확인하세요. grep이 일치 항목을 찾지 못하면 종료 코드 1입니다. 앞 단계에서 만든 서비스 계정만 있어야 합니다.",
        "vpc-…\n서비스 계정 존재, Deployment와 릴리스 없음",
      ],
      [
        "차트 설치",
        "{{code}}",
        "-n은 설치할 네임스페이스입니다. --set으로 기존 서비스 계정과 VPC를 지정합니다. --wait는 준비될 때까지 최대 5분 기다립니다. 시간 초과가 나도 리소스가 남을 수 있습니다.",
        "STATUS: deployed\nREVISION: 1\nREADY 2/2 (기본 복제 수 기준)",
      ],
      [
        "배포와 웹훅 점검",
        'kubectl rollout status deployment/"$R" -n kube-system --timeout=2m\nkubectl get ingressclass alb\nkubectl -n kube-system get endpointslices -l kubernetes.io/service-name=aws-load-balancer-webhook-service\nkubectl -n kube-system logs deployment/"$R" --tail=20',
        "rollout은 새 복제본의 준비 상태를 확인합니다. IngressClass의 컨트롤러 값과 웹훅의 실제 Pod 주소를 확인하세요. 이 시점에는 ALB를 요청하지 않았습니다.",
        "successfully rolled out\nalb → ingress.k8s.aws/alb\nENDPOINTS에 Pod IP 표시",
      ],
    ],
    [
      [
        "context deadline exceeded",
        "helm status aws-load-balancer-controller -n kube-system 및 kubectl get events -n kube-system --sort-by=.lastTimestamp로 Pending, 이미지 다운로드 실패, 계정 누락을 구분하세요.",
      ],
      [
        "failed calling webhook",
        "EndpointSlice가 비었다면 컨트롤러 Pod 준비 상태를 먼저 고치세요. 주소가 있는데 시간 초과라면 제어 영역에서 웹훅 대상 TCP 9443으로 통신 가능한지 확인하세요.",
      ],
    ],
    "다음 ALB 실습을 마치고 Ingress 및 AWS 대상 그룹 삭제를 확인한 뒤에만 이번 릴리스를 제거하세요. CRD는 공유될 수 있어 그대로 둡니다. 마지막으로 IRSA 단원의 정리를 진행합니다.",
    "helm uninstall aws-load-balancer-controller -n kube-system --wait",
  ],
  alb: [
    "내부 ALB에서 웹 응답 받기",
    "ALB와 네트워크 비용이 발생합니다. 앞 단원의 컨트롤러, VPC CNI, 서로 다른 가용 영역의 사설 서브넷 2개 이상과 내부망 접근이 필요합니다. 서브넷의 kubernetes.io/role/internal-elb 태그와 여유 IP를 확인하세요. 전용 alb-lab 네임스페이스와 nginx의 기본 / 경로를 사용합니다.",
    [
      [
        "백엔드 배포",
        "kubectl config current-context\nkubectl create namespace alb-lab && (\nkubectl -n alb-lab create deployment web --image=nginx:stable-alpine\nkubectl -n alb-lab rollout status deployment/web --timeout=2m\nkubectl -n alb-lab expose deployment web --port=80 --target-port=80\nkubectl -n alb-lab get endpointslices -l kubernetes.io/service-name=web\n)",
        "네임스페이스가 이미 있으면 실습과 정리를 중단하세요. Deployment가 nginx Pod를 관리합니다. expose는 ClusterIP Service의 80번 포트를 컨테이너의 80번에 연결합니다. ENDPOINTS가 비어 있으면 다음 단계로 넘어가지 마세요.",
        "deployment … successfully rolled out\nservice/web exposed\nENDPOINTS에 Pod IP",
      ],
      [
        "내부 Ingress 적용",
        "kubectl apply -f - <<'YAML'\n{{alb}}\nYAML\nkubectl -n alb-lab get ingress web -w",
        "scheme은 내부망 로드 밸런서로 제한합니다. ip 모드는 Pod IP로 직접 전달합니다. nginx에 /health가 없으므로 상태 확인 경로를 /로 바꿨습니다. ADDRESS가 나타나면 Ctrl+C로 감시만 종료합니다.",
        "ingress.networking.k8s.io/web created\n수 분 뒤 ADDRESS에 internal-…elb.amazonaws.com",
      ],
      [
        "클러스터 내부에서 응답 확인",
        'HOST=$(kubectl -n alb-lab get ingress web -o jsonpath=\'{.status.loadBalancer.ingress[0].hostname}\')\necho "$HOST"\nkubectl -n alb-lab run probe --image=busybox:1.37 --restart=Never --rm -i -- wget -S -O - "http://${HOST:?ADDRESS 대기}/"',
        "jsonpath로 DNS 이름을 추출합니다. 임시 Pod에서 요청해 사설 주소에 접근하며 --rm이 종료된 Pod를 정리합니다. AWS 콘솔의 대상 그룹에서도 Healthy인지 확인하세요.",
        "HTTP/1.1 200 OK\nWelcome to nginx!",
      ],
    ],
    [
      [
        "ADDRESS가 비어 있음",
        "kubectl -n alb-lab describe ingress web의 Events를 확인하세요. subnet 오류면 서로 다른 AZ의 태그와 가용 IP, AccessDenied면 컨트롤러 로그와 IRSA 정책을 확인합니다.",
      ],
      [
        "503 또는 대상 Unhealthy",
        "Service 선택자와 Pod 준비 상태, 80번 포트 및 보안 그룹을 확인하세요. 상태 검사 실패만으로 503이라고 단정하지 말고 대상 그룹의 사유 코드와 / 응답도 확인하세요.",
      ],
    ],
    "컨트롤러가 동작하는 동안 Ingress부터 삭제하세요. AWS 콘솔에서 해당 ALB와 대상 그룹이 사라졌는지 확인하고 이 실습에서 새로 만든 전용 네임스페이스만 지우세요. 이어서 컨트롤러와 IRSA 순으로 정리합니다.",
    "kubectl -n alb-lab delete ingress web --wait --timeout=5m\n# AWS 리소스 삭제 확인 후\nkubectl delete namespace alb-lab",
  ],
  rollback: [
    "릴리스 변경과 롤백 재현",
    "Helm과 kubectl이 연결된 실습 클러스터, 빈 작업 폴더가 필요합니다. 운영 컨트롤러 대신 ConfigMap 하나만 포함한 차트로 복구를 연습합니다. ALB가 없어도 됩니다.",
    [
      [
        "기준 릴리스 생성",
        "kubectl config current-context\nkubectl create namespace rollback-lab && (\nmkdir -p lab-chart/templates\nprintf 'apiVersion: v2\\nname: lab\\nversion: 0.1.0\\n' > lab-chart/Chart.yaml\ncat > lab-chart/templates/config.yaml <<'YAML'\napiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: lab-config\ndata:\n  mode: {{ .Values.mode | quote }}\nYAML\nhelm install demo ./lab-chart -n rollback-lab --set mode=stable\n)",
        "네임스페이스가 이미 있으면 실습과 정리를 중단하세요. Chart.yaml이 패키지를 정의하고 templates에서 mode를 문자열로 렌더링합니다. demo는 릴리스 이름입니다. 처음 설치할 때의 정상 값은 stable입니다.",
        "STATUS: deployed\nREVISION: 1",
      ],
      [
        "잘못된 설정 탐지",
        "helm upgrade demo ./lab-chart -n rollback-lab --set mode=wrong\nhelm history demo -n rollback-lab\nkubectl -n rollback-lab get cm lab-config -o jsonpath='{.data.mode}{\"\\n\"}'",
        "wrong도 유효한 문자열이므로 배포는 성공합니다. history로 변경 시점과 정상 리비전을 찾고 실제 설정과 비교하세요. deployed 상태만으로 업무 동작을 보장할 수 없습니다.",
        "1 superseded\n2 deployed\nwrong",
      ],
      [
        "정상 리비전 복구",
        "helm rollback demo 1 -n rollback-lab --wait\nhelm history demo -n rollback-lab\nkubectl -n rollback-lab get cm lab-config -o jsonpath='{.data.mode}{\"\\n\"}'",
        "1은 복구할 과거 리비전입니다. 이력은 삭제되지 않고 새 리비전 3이 생성됩니다. 실제 컨트롤러라면 추가로 Pod 로그, Ingress 주소, HTTP 응답을 검사하세요.",
        "Rollback was a success! …\n3 deployed … Rollback to 1\nstable",
      ],
    ],
    [
      [
        "release: not found",
        "helm list -A로 이름과 네임스페이스를 확인하고 kubectl config current-context로 현재 클러스터를 비교하세요.",
      ],
      [
        "revision not found",
        "helm history demo -n rollback-lab에서 남아 있는 정상 번호를 선택하세요. 이력이 정리됐다면 검증된 이전 차트와 values로 다시 배포해야 합니다.",
      ],
    ],
    "릴리스를 먼저 제거하고 이번 실습에서 만든 전용 네임스페이스를 삭제하세요. 로컬 lab-chart 디렉터리는 다음 연습에 재사용할 수 있습니다.",
    "helm uninstall demo -n rollback-lab\nkubectl delete namespace rollback-lab",
  ],
};
export const labs = Object.fromEntries(
  lessons.map(({ id, code }) => {
    const [title, prep, steps, errors, cleanup, command] = data[id];
    return [
      id,
      {
        title,
        prep,
        errors,
        cleanup,
        command,
        steps: steps.map(([label, snippet, description, result]) => ({
          label,
          description,
          result,
          snippet: snippet
            .replace("{{code}}", () => code)
            .replace("{{alb}}", () =>
              code
                .replace("namespace: dev", "namespace: alb-lab")
                .replace("/health", "/"),
            ),
        })),
      },
    ];
  }),
);

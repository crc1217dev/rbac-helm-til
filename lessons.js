export const lessons = [
  [
    "rbac",
    "RBAC의 기본 개념",
    "역할 기반 접근 제어(RBAC)는 사용자에게 역할을 부여하고, 역할에 연결된 권한으로 요청을 허용할지 결정합니다.",
    ["사용자", "역할", "권한", "리소스"],
    [
      "개발자 민지는 dev 팀에 속합니다. 먼저 인증을 통해 요청자가 민지라는 사실을 확인합니다.",
      "dev 팀과 pod-reader 역할을 연결합니다. 팀원을 추가할 때마다 개별 권한을 복사할 필요가 없습니다.",
      "pod-reader는 Pod를 하나 읽는 get과 목록을 보는 list만 허용합니다. 삭제하려면 별도의 delete 권한이 필요합니다.",
      "대상은 dev 네임스페이스의 pods입니다. 운영 환경인 prod의 Pod나 dev의 Secret까지 읽을 수는 없습니다.",
    ],
    "Kubernetes에 적용하기",
    "Role은 허용할 동작을 정의하고 RoleBinding은 그 역할을 주체와 연결합니다. 아래 두 리소스는 dev 안에서만 유효합니다. ClusterRole도 RoleBinding으로 연결하면 해당 네임스페이스로 범위를 좁힐 수 있습니다.",
    `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: {name: pod-reader, namespace: dev}
rules:
  - apiGroups: [""]
    resources: ["pods"]
    verbs: ["get", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: {name: dev-read, namespace: dev}
subjects:
  - kind: Group
    name: dev
    apiGroup: rbac.authorization.k8s.io
roleRef:
  kind: Role
  name: pod-reader
  apiGroup: rbac.authorization.k8s.io`,
    "위 권한만 가진 민지가 dev의 Pod를 삭제할 수 있을까요?",
    ["허용", "거부"],
    1,
    "허용 목록에 delete가 없습니다. Kubernetes RBAC는 여러 역할의 허용 권한을 합산하므로 다른 바인딩도 확인하세요.",
    "https://kubernetes.io/docs/reference/access-authn-authz/rbac/",
  ],
  [
    "eks",
    "EKS Access API",
    "AWS IAM 역할로 인증한 개발자가 kubectl로 Pod 목록을 조회하는 과정을 따라가 봅니다.",
    ["IAM 역할", "Access Entry", "인가 검사", "K8s API"],
    [
      "aws sts get-caller-identity로 실제 호출 역할을 확인하세요. kubectl은 kubeconfig의 exec 설정을 통해 aws eks get-token을 실행합니다.",
      "클러스터 인증 모드가 API 또는 API_AND_CONFIG_MAP이어야 합니다. STANDARD 유형의 Access Entry가 IAM 역할 ARN과 Kubernetes 그룹 dev를 연결합니다.",
      "앞 단원의 RoleBinding이 dev 그룹을 허용합니다. EKS 액세스 정책을 별도로 연결해도 권한이 추가됩니다. 어느 한쪽에서 허용하면 다른 쪽에서 범위를 줄일 수 없습니다.",
      "API 서버가 dev의 pods 목록을 반환합니다. 타임아웃이면 엔드포인트 연결을, 401이면 토큰과 역할을, 403이면 그룹과 정책 범위를 먼저 확인합니다.",
    ],
    "개발팀 역할 연결",
    "관리자가 기존 IAM 역할을 등록한 뒤 해당 역할의 세션에서 조회와 삭제를 각각 검사하세요. 관리용 EKS API 호출 권한과 클러스터 내부의 Pod 조회 권한은 별개입니다.",
    `# 관리자 세션 · 실제 클러스터와 역할 ARN 지정
aws eks describe-cluster --name "$CLUSTER" --query cluster.accessConfig
aws eks create-access-entry --cluster-name "$CLUSTER" \\
  --principal-arn "$ROLE_ARN" --kubernetes-groups dev --type STANDARD

# 개발자 세션 · 같은 리전에서 실행
aws sts get-caller-identity
aws eks update-kubeconfig --name "$CLUSTER"
kubectl auth can-i list pods -n dev
kubectl auth can-i delete pods -n dev`,
    "dev에서만 읽기를 허용했는데 prod 조회도 됩니다. 무엇을 확인할까요?",
    ["추가 정책과 바인딩", "Pod 이미지 태그"],
    0,
    "클러스터 범위의 EKS 액세스 정책이나 ClusterRoleBinding이 추가 권한을 줄 수 있습니다.",
    "https://docs.aws.amazon.com/eks/latest/userguide/access-entries.html",
  ],
  [
    "spring",
    "Spring Security와 AOP",
    "주문 내역을 조회할 때 URL, 서비스 메서드, 실제 주문 소유자를 차례로 확인합니다.",
    ["HTTP 요청", "필터 체인", "AOP 프록시", "주문 조회"],
    [
      "인증 필터가 검증한 사용자와 권한을 SecurityContext에 저장합니다. 클라이언트가 보낸 사용자 ID만으로 신원을 결정하지 않습니다.",
      "SecurityFilterChain의 authorizeHttpRequests로 공개 경로를 분리하고 나머지 요청에는 인증을 요구합니다. 먼저 일치하는 규칙이 적용됩니다.",
      "@EnableMethodSecurity를 켜면 Spring 빈의 프록시가 호출 전에 @PreAuthorize 표현식을 평가합니다. 같은 객체 안에서 this로 직접 호출하면 프록시를 거치지 않습니다.",
      "저장소의 조회 조건에도 로그인한 사용자의 식별자를 포함합니다. 같은 역할이라도 다른 사람의 주문을 열 수 없게 합니다.",
    ],
    "서비스에서 소유권 검사",
    '아래는 설정과 서비스의 발췌 예시입니다. hasRole("USER")는 기본적으로 ROLE_USER 권한을 찾습니다. 권한 문자열을 그대로 검사할 때는 hasAuthority를 씁니다.',
    `@Configuration
@EnableMethodSecurity
class SecurityConfig {
  @Bean
  SecurityFilterChain web(HttpSecurity http) throws Exception {
    return http.authorizeHttpRequests(a -> a
        .requestMatchers("/public/**").permitAll()
        .anyRequest().authenticated())
      .httpBasic(Customizer.withDefaults()).build();
  }
}

// OrderService 빈 내부
@PreAuthorize("hasRole('USER')")
public Optional<Order> read(long id) {
  var auth = SecurityContextHolder.getContext().getAuthentication();
  return orders.findByIdAndOwner(id, auth.getName());
}`,
    "같은 빈에서 this.read(id)를 호출하면 메서드 보안이 항상 적용될까요?",
    ["항상 적용", "프록시를 우회할 수 있음"],
    1,
    "보안 검사를 별도 서비스 빈에 두고 주입받은 프록시를 통해 호출하세요.",
    "https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html",
  ],
  [
    "supabase",
    "Supabase 익명 인증",
    "로그인 전 방문자와 익명 로그인을 마친 사용자는 서로 다른 데이터베이스 역할로 접근합니다.",
    ["공개 키", "익명 로그인", "JWT", "RLS"],
    [
      "브라우저에는 publishable 키를 사용합니다. 기존 anon 키처럼 프로젝트를 지정하며 사용자 세션이 없는 요청은 anon 역할입니다. secret이나 service_role 키는 서버에만 둡니다.",
      "signInAnonymously()는 고유한 사용자 ID와 세션을 만듭니다. 남용 방지를 위해 CAPTCHA와 요청 제한을 적용하세요. 로그아웃 전에 계정을 연결해야 다른 기기에서 복구할 수 있습니다.",
      "익명 로그인도 authenticated 역할입니다. is_anonymous 클레임으로 구분합니다. SDK의 세션 갱신을 사용하고 토큰을 URL이나 로그에 남기지 마세요.",
      "RLS는 각 행의 owner_id와 auth.uid()를 비교합니다. 영구 회원 전용 작업에는 is_anonymous가 false인지도 확인합니다.",
    ],
    "내 노트만 읽기",
    "owner_id가 uuid인 notes와 SELECT 권한을 전제합니다. 익명 로그인 사용자도 자신의 노트를 읽습니다. 영구 회원만 허용하려면 아래 조건을 추가하세요. 다른 허용 정책이 OR로 결합되는지도 점검합니다.",
    `alter table public.notes enable row level security;
create policy "read own notes" on public.notes
  for select to authenticated
  using ((select auth.uid()) = owner_id);

-- 영구 회원 전용이라면 using 괄호 안에 추가
-- and (auth.jwt() ->> 'is_anonymous')::boolean is false`,
    "익명 로그인을 마친 세션의 역할은 무엇일까요?",
    ["authenticated", "anon"],
    0,
    "anon은 사용자 세션이 없는 상태입니다. 익명 로그인은 인증된 사용자 세션을 발급합니다.",
    "https://supabase.com/docs/guides/auth/auth-anonymous",
  ],
  [
    "lambda",
    "JWT와 Lambda 접근 제어",
    "API Gateway HTTP API에서 공개 경로와 보호 경로를 나누고 Lambda에서 데이터 소유권을 확인합니다.",
    ["클라이언트", "JWT 검증", "Scope", "Lambda"],
    [
      "공개 GET /catalog에는 토큰을 요구하지 않고 요청량을 제한합니다. GET /notes/{id}에는 발급자의 액세스 토큰을 Bearer 방식으로 보냅니다.",
      "JWT Authorizer가 지원하는 RSA 서명과 발급자, 대상, 만료 시각 등을 검증합니다. 단순 디코딩으로는 위조를 걸러낼 수 없습니다.",
      "보호 경로에 notes:read 스코프를 요구합니다. 복수 스코프를 지정하면 적어도 하나가 일치해야 합니다. 익명 세션에도 같은 스코프가 발급되는지 확인하세요.",
      "HTTP API payload 2.0의 검증된 sub로 소유자를 제한합니다. Lambda 직접 호출 권한과 대체 진입점도 제한해야 이벤트의 신뢰 경계가 유지됩니다.",
    ],
    "익명 세션 차단",
    "아래는 발급자가 is_anonymous를 제공하는 경우의 예시입니다. 클레임이 없을 때도 거부합니다. 만료된 토큰은 클라이언트가 인증 제공자를 통해 갱신해야 합니다.",
    `export async function handler(event) {
  const c = event.requestContext?.authorizer?.jwt?.claims
  if (!c?.sub) return { statusCode: 401 }
  if (String(c.is_anonymous) !== "false")
    return { statusCode: 403 }
  const note = await findByIdAndOwner(event.pathParameters.id, c.sub)
  return note ? { statusCode: 200, body: JSON.stringify(note) }
              : { statusCode: 404 }
}`,
    "유효한 토큰에 notes:read가 있으면 모든 노트를 읽어도 될까요?",
    ["허용", "소유권도 확인"],
    1,
    "스코프는 작업 종류를 제한합니다. 개별 데이터 접근은 서버에서 다시 확인합니다.",
    "https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-jwt-authorizer.html",
  ],

  [
    "helm",
    "Helm의 기본 구조",
    "Helm은 Kubernetes 리소스 템플릿과 설정을 하나의 패키지로 묶어 설치하고 변경 이력을 관리합니다.",
    ["Chart", "Values", "Template", "Release"],
    [
      "Chart.yaml은 차트의 이름과 버전을 정의합니다. appVersion은 배포할 애플리케이션 버전으로 차트 버전과 다를 수 있습니다.",
      "기본 values.yaml 위에 환경별 -f 파일과 --set 값을 적용합니다. 같은 키는 뒤에서 지정한 값이 우선합니다.",
      "helm template으로 렌더링된 Deployment와 Service를 먼저 확인합니다. 로컬 렌더링만으로는 클러스터 권한과 웹훅 동작까지 검증되지 않습니다.",
      "특정 네임스페이스에 설치한 차트 인스턴스를 릴리스라고 합니다. 같은 차트를 다른 이름과 설정으로 여러 번 설치할 수 있습니다.",
    ],
    "컨트롤러 차트 살펴보기",
    "일반 EKS 클러스터를 기준으로 합니다. EKS Auto Mode를 사용한다면 내장 로드 밸런싱 기능과 중복되는지 먼저 확인하세요. 아래 명령은 차트 정보를 조회합니다.",
    `helm repo add eks https://aws.github.io/eks-charts
helm repo update eks
helm search repo eks/aws-load-balancer-controller --versions
helm show values eks/aws-load-balancer-controller`,
    "같은 차트를 두 환경에 설치하면 무엇으로 구분할까요?",
    ["릴리스 이름과 네임스페이스", "Chart.yaml의 작성자"],
    0,
    "릴리스는 네임스페이스 단위로 관리됩니다.",
    "https://helm.sh/docs/intro/using_helm/",
  ],
  [
    "irsa",
    "IAM과 서비스 계정",
    "AWS Load Balancer Controller가 AWS API를 호출하려면 클러스터 내부 권한과 별도로 AWS 권한이 필요합니다.",
    ["Pod", "서비스 계정", "STS", "AWS API"],
    [
      "컨트롤러 Pod가 kube-system의 전용 서비스 계정으로 실행됩니다. 여기서는 IRSA를 사용합니다.",
      "클러스터의 IAM OIDC 공급자를 등록하고 계정에 IAM 역할 ARN을 연결합니다. 역할 신뢰 정책의 sub와 aud 조건으로 주체를 제한합니다.",
      "AWS SDK가 투영된 토큰으로 AssumeRoleWithWebIdentity를 호출해 임시 자격 증명을 얻고 갱신합니다.",
      "IAM 역할에 컨트롤러 버전에 맞는 공식 정책을 연결해야 ELB와 보안 그룹 등을 조정할 수 있습니다. 노드 전체에 권한을 주지 마세요.",
    ],
    "IRSA 구성 확인",
    "공식 가이드에 따라 정책을 생성하고 POLICY_ARN을 지정하세요. eksctl은 CloudFormation으로 역할을 만듭니다. 기존 계정이 있으면 먼저 연결 상태를 확인하세요.",
    `eksctl utils associate-iam-oidc-provider --cluster "$CLUSTER" --approve
eksctl create iamserviceaccount --cluster "$CLUSTER" \\
  --namespace kube-system --name aws-load-balancer-controller \\
  --attach-policy-arn "$POLICY_ARN" --approve
kubectl get sa aws-load-balancer-controller -n kube-system -o yaml`,
    "Pod 조회는 되는데 ELB API가 AccessDenied를 반환합니다. 먼저 볼 곳은?",
    ["RoleBinding", "IAM 역할과 정책"],
    1,
    "AWS 리소스 조작 권한은 IAM에서 확인합니다.",
    "https://docs.aws.amazon.com/eks/latest/userguide/iam-roles-for-service-accounts.html",
  ],
  [
    "controller",
    "Load Balancer Controller 설치",
    "Helm으로 컨트롤러를 설치하면 컨트롤러가 Ingress와 Service의 변경을 감지해 AWS 리소스를 조정합니다.",
    ["버전 선택", "설정 주입", "Helm 설치", "상태 확인"],
    [
      "EKS 버전과 호환되는 차트 버전을 골라 CHART_VERSION에 지정합니다. 해당 앱 버전의 IAM 정책과 CRD 변경 사항도 확인합니다.",
      "기존 IRSA 계정을 재사용하도록 create=false와 계정 이름을 함께 설정합니다. IMDS에 접근할 수 없는 환경에서는 region과 vpcId도 명시합니다.",
      "upgrade --install은 릴리스가 없으면 생성하고 있으면 갱신합니다. 기존 설치를 갱신할 때 Helm이 CRD를 자동 갱신하지 않으므로 먼저 마지막 단원을 확인하세요.",
      "Deployment의 준비 상태와 로그를 확인합니다. 컨트롤러 설치만으로 ALB가 생기지는 않습니다.",
    ],
    "차트 설치와 대기",
    "앞에서 등록한 eks 저장소를 사용합니다. 현재 kubectl 컨텍스트와 AWS 계정, 리전을 확인하고 실제 환경의 변수 네 개를 지정하세요.",
    `kubectl config current-context
helm upgrade --install aws-load-balancer-controller \\
  eks/aws-load-balancer-controller -n kube-system \\
  --version "$CHART_VERSION" --set clusterName="$CLUSTER" \\
  --set region="$REGION" --set vpcId="$VPC_ID" \\
  --set serviceAccount.create=false \\
  --set serviceAccount.name=aws-load-balancer-controller \\
  --wait --timeout 5m
kubectl -n kube-system get deploy aws-load-balancer-controller`,
    "기존 IRSA 계정을 연결할 때 serviceAccount.create 값은?",
    ["false", "true"],
    0,
    "false와 기존 계정 이름으로 중복 생성을 피합니다.",
    "https://docs.aws.amazon.com/eks/latest/userguide/lbc-helm.html",
  ],
  [
    "alb",
    "Ingress와 ALB 연결",
    "내부용 ALB에서 경로를 기준으로 요청을 웹 애플리케이션까지 전달하는 과정을 살펴봅니다.",
    ["Ingress", "ALB", "대상 그룹", "Pod"],
    [
      "ingressClassName이 alb인 규칙에 호스트나 경로와 백엔드 Service 포트를 선언합니다. TCP 수준의 NLB는 일반적으로 LoadBalancer 타입 Service를 사용합니다.",
      "컨트롤러가 서로 다른 가용 영역의 서브넷을 찾아 ALB와 리스너 규칙을 구성합니다. internal은 사설 접근용이며 사용자 인증은 별도로 필요합니다.",
      "ip 모드는 Service의 엔드포인트에서 Pod IP를 찾아 대상으로 등록합니다. instance 모드는 노드의 NodePort로 보냅니다.",
      "애플리케이션이 /health에서 성공을 응답해야 정상 대상으로 트래픽을 받습니다. 실패하면 포트와 보안 그룹, 응답 코드를 확인하세요.",
    ],
    "내부망 Ingress 예시",
    "dev에 80번 포트를 제공하는 web Service와 VPC에서 라우팅 가능한 Pod IP가 필요합니다. 실제 적용 시 AWS 비용이 발생합니다. 운영 환경에는 HTTPS 리스너와 인증서를 구성하세요.",
    `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  namespace: dev
  annotations:
    alb.ingress.kubernetes.io/scheme: internal
    alb.ingress.kubernetes.io/target-type: ip
    alb.ingress.kubernetes.io/healthcheck-path: /health
spec:
  ingressClassName: alb
  rules:
    - http:
        paths:
          - path: /
            pathType: Prefix
            backend:
              service:
                name: web
                port: {number: 80}`,
    "ip 모드에서 대상 그룹에 등록되는 주소는?",
    ["노드 주소", "Pod IP"],
    1,
    "Service는 대상 검색에 쓰이며 ALB는 등록된 Pod에 직접 전달합니다.",
    "https://docs.aws.amazon.com/eks/latest/userguide/alb-ingress.html",
  ],
  [
    "rollback",
    "장애 진단과 롤백",
    "Ingress 주소가 비어 있거나 배포 후 오류가 발생하면 어떤 단계에서 실패했는지 먼저 좁힙니다.",
    ["이벤트", "로그", "수정", "복구"],
    [
      "Ingress의 Events에서 서브넷 탐색과 모델 생성 오류를 봅니다. 주소는 있지만 503이면 대상 그룹 상태와 Service 엔드포인트를 확인하세요.",
      "컨트롤러 로그의 AccessDenied는 IAM 정책과 신뢰 관계를, 웹훅 연결 실패는 Pod 준비 상태와 네트워크를 확인합니다.",
      "업그레이드 전에 대상 차트의 CRD를 추출하고 변경 내용을 검토합니다. 필요하면 공식 릴리스 지침대로 CRD부터 갱신하고 차트를 적용합니다.",
      "helm history에서 정상 리비전을 골라 복구합니다. CRD나 AWS 리소스까지 자동으로 원상 복구되지는 않으므로 실제 요청도 검사합니다.",
    ],
    "운영 점검 순서",
    "아래 변경 명령은 검토 후 실행하도록 주석 처리했습니다. 실습을 끝낼 때는 먼저 Ingress를 지우고 ALB와 대상 그룹 정리를 확인한 뒤 전용 컨트롤러를 제거하세요.",
    `R=aws-load-balancer-controller
kubectl describe ingress web -n dev
kubectl -n kube-system logs deployment/$R --tail=80
helm history "$R" -n kube-system
helm show crds eks/$R --version "$CHART_VERSION" > crds.yaml
kubectl diff -f crds.yaml
# 업그레이드 전 필요한 경우
# kubectl apply -f crds.yaml
# 실패 후 정상 리비전으로 복구할 경우
# helm rollback "$R" "$REVISION" -n kube-system --wait`,
    "helm rollback만으로 CRD 버전도 복구될까요?",
    ["별도 검토가 필요함", "항상 자동 복구됨"],
    0,
    "CRD는 클러스터 전체에서 공유됩니다. 저장된 리소스와의 호환성까지 확인하세요.",
    "https://helm.sh/docs/chart_best_practices/custom_resource_definitions/",
  ],
].map(
  ([
    id,
    title,
    intro,
    steps,
    details,
    heading,
    body,
    code,
    question,
    options,
    answer,
    why,
    url,
  ]) => ({
    id,
    title,
    intro,
    steps,
    details,
    heading,
    body,
    code,
    question,
    options,
    answer,
    why,
    url,
  }),
);

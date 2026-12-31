import { render, Dynamic } from "solid-js/web";
import { labs } from "./labs";
import { createSignal, For, Show, onCleanup } from "solid-js";
import Layers from "lucide-solid/icons/layers";
import ShieldCheck from "lucide-solid/icons/shield-check";
import ShipWheel from "lucide-solid/icons/ship-wheel";
import ArrowRight from "lucide-solid/icons/arrow-right";
import UserRound from "lucide-solid/icons/user-round";
import KeyRound from "lucide-solid/icons/key-round";
import Box from "lucide-solid/icons/box";
import Users from "lucide-solid/icons/users";
import Cloud from "lucide-solid/icons/cloud";
import Server from "lucide-solid/icons/server";
import FileCode from "lucide-solid/icons/file-code";
import Database from "lucide-solid/icons/database";
import LockKeyhole from "lucide-solid/icons/lock-keyhole";
import Workflow from "lucide-solid/icons/workflow";
import Network from "lucide-solid/icons/network";
import Container from "lucide-solid/icons/container";
import Settings from "lucide-solid/icons/settings";
import History from "lucide-solid/icons/history";
import ChevronRight from "lucide-solid/icons/chevron-right";
import Check from "lucide-solid/icons/check";
import Copy from "lucide-solid/icons/copy";
import ExternalLink from "lucide-solid/icons/external-link";
import Sun from "lucide-solid/icons/sun";
import Moon from "lucide-solid/icons/moon";
import List from "lucide-solid/icons/list";
import BookOpen from "lucide-solid/icons/book-open";
import ArrowUpRight from "lucide-solid/icons/arrow-up-right";
import "@fontsource-variable/noto-sans-kr";
import "./style.css";
import Art from "./art";
import { lessons } from "./lessons";
const icons = [
  [UserRound, Users, KeyRound, Box],
  [UserRound, Cloud, ShieldCheck, Server],
  [Network, Settings, ShieldCheck, Database],
  [KeyRound, UserRound, LockKeyhole, Database],
  [UserRound, ShieldCheck, KeyRound, Server],
  [Box, Settings, FileCode, Layers],
  [Container, UserRound, KeyRound, Cloud],
  [List, Settings, ShipWheel, Check],
  [Network, Cloud, Workflow, Box],
  [List, FileCode, Settings, History],
];
const num = (i) => String(i + 1).padStart(2, "0");
function read(k) {
  try {
    return localStorage.getItem("stack-" + k);
  } catch {}
}
function save(k, v) {
  try {
    localStorage.setItem("stack-" + k, v);
  } catch {}
}
function App() {
  const route = () =>
    Math.max(
      0,
      lessons.findIndex((l) => l.id === location.hash.slice(1)),
    );
  const [index, setIndex] = createSignal(route()),
    [light, setLight] = createSignal(read("light") === "true"),
    [done, setDone] = createSignal(
      lessons.filter((l) => read(l.id) === "yes").map((l) => l.id),
    );
  const start = () => (index() < 5 ? 0 : 5);
  let article;
  function revealLesson() {
    const current = document.querySelector("aside [aria-current]");
    if (!current) return;
    const menu = current.parentElement;
    menu.scrollLeft +=
      current.getBoundingClientRect().left - menu.getBoundingClientRect().left;
  }
  requestAnimationFrame(revealLesson);
  function navigate() {
    setIndex(route());
    requestAnimationFrame(() => {
      revealLesson();
      article.scrollIntoView({ block: "start" });
      article.focus({ preventScroll: true });
    });
  }
  window.addEventListener("hashchange", navigate);
  onCleanup(() => window.removeEventListener("hashchange", navigate));
  return (
    <div class="site" classList={{ light: light(), blue: start() === 5 }}>
      <header>
        <div class="wrap bar">
          <a class="brand" href="./">
            <Layers />
            Stacknote
          </a>
          <div class="progress">
            <span>학습 진도</span>
            <div>
              <i style={{ width: done().length * 10 + "%" }} />
            </div>
            <b>{done().length} / 10</b>
          </div>
          <button
            aria-label="테마 변경"
            onClick={() => {
              setLight(!light());
              save("light", light());
            }}
          >
            {light() ? <Moon /> : <Sun />}
          </button>
          <a
            class="repo"
            href="https://github.com/crc1217dev/rbac-helm-til"
            target="_blank"
            rel="noopener"
          >
            GitHub <ArrowUpRight />
          </a>
        </div>
      </header>
      <main class="wrap">
        <section class="hero">
          <div>
            <strong>EKS STUDY GUIDE</strong>
            <h1>
              RBAC <span>&</span> Helm
            </h1>
            <p>
              접근 제어부터 로드 밸런서 배포까지, EKS의 핵심을 단계별로
              익혀보세요.
            </p>
          </div>
          <Art />
        </section>
        <nav>
          <For each={["RBAC", "Helm"]}>
            {(name, i) => (
              <a
                classList={{ active: start() === i() * 5 }}
                href={"#" + lessons[i() * 5].id}
              >
                {i() ? <ShipWheel /> : <ShieldCheck />}
                {name}
                <small>5</small>
              </a>
            )}
          </For>
        </nav>
        <div class="layout">
          <aside>
            <h3>
              <List />
              학습 목차
            </h3>
            <For each={lessons.slice(start(), start() + 5)}>
              {(l, i) => (
                <a
                  href={"#" + l.id}
                  aria-current={index() === start() + i() ? "page" : undefined}
                >
                  <span>{done().includes(l.id) ? <Check /> : num(i())}</span>
                  {l.title}
                  <Show when={index() === start() + i()}>
                    <ChevronRight />
                  </Show>
                </a>
              )}
            </For>
          </aside>
          <article ref={article} tabindex="-1">
            <Show when={lessons[index()]} keyed>
              {(l) => (
                <Lesson
                  l={l}
                  idx={index()}
                  complete={() => {
                    if (!done().includes(l.id)) {
                      setDone([...done(), l.id]);
                      save(l.id, "yes");
                    }
                  }}
                />
              )}
            </Show>
          </article>
        </div>
      </main>
    </div>
  );
}
function Code({ value }) {
  const [copy, setCopy] = createSignal("복사");
  let timer;
  onCleanup(() => clearTimeout(timer));
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(value);
      setCopy("복사 완료");
    } catch {
      setCopy("직접 선택해 주세요");
    }
    clearTimeout(timer);
    timer = setTimeout(() => setCopy("복사"), 1800);
  }
  return (
    <div class="code">
      <button onClick={copyCode} aria-live="polite">
        <Copy />
        {copy()}
      </button>
      <pre>
        <code>{value}</code>
      </pre>
    </div>
  );
}
function Lab({ lab }) {
  return (
    <section class="lab">
      <strong>HANDS-ON LAB</strong>
      <h3>{lab.title}</h3>
      <p>{lab.prep}</p>
      <p class="hint">
        터미널 명령은 Bash 기준입니다. Windows에서는 WSL을 사용하세요. 명령은
        단계별로 확인하고, &lt;&lt;로 시작하는 입력 블록은 종료 표시까지 함께
        실행하세요. 예상 출력은 환경에 따라 달라집니다.
      </p>
      <For each={lab.steps}>
        {(s, i) => (
          <section class="task">
            <h4>
              <span>{num(i())}</span>
              {s.label}
            </h4>
            <p>{s.description}</p>
            <Code value={s.snippet} />
            <div class="result">
              <b>예상 실행 결과</b>
              <pre>{s.result}</pre>
            </div>
          </section>
        )}
      </For>
      <h3>자주 발생하는 오류와 해결 방법</h3>
      <For each={lab.errors}>
        {([symptom, fix]) => (
          <details>
            <summary>{symptom}</summary>
            <p class="enter">{fix}</p>
          </details>
        )}
      </For>
      <h3>실습 정리</h3>
      <p>{lab.cleanup}</p>
      <Code value={lab.command} />
    </section>
  );
}
function Lesson({ l, idx, complete }) {
  const [step, setStep] = createSignal(0),
    [answer, setAnswer] = createSignal();
  let labStart, quiz;
  const jump = (target) =>
    target.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  return (
    <div class="enter">
      <div class="meta">
        LESSON {num(idx % 5)}{" "}
        <a href={l.url} target="_blank" rel="noopener">
          <BookOpen />
          공식 문서
          <ExternalLink />
        </a>
      </div>
      <h2>{l.title}</h2>
      <p>{l.intro}</p>
      <div class="jump">
        <button onClick={() => jump(labStart)}>
          실습 따라하기 · {labs[l.id].steps.length}단계 <ChevronRight />
        </button>
        <button onClick={() => jump(quiz)}>퀴즈로 이동</button>
      </div>
      <section class="diagram">
        <div class="flow">
          <For each={l.steps}>
            {(s, i) => (
              <>
                {i() > 0 && <ArrowRight />}
                <button
                  aria-pressed={step() === i()}
                  onClick={() => setStep(i())}
                >
                  <Dynamic component={icons[idx][i()]} />
                  {s}
                </button>
              </>
            )}
          </For>
        </div>
        <div aria-live="polite">
          <Show when={l.details[step()]} keyed>
            {(text) => (
              <p class="enter">
                <b>0{step() + 1}</b>
                {text}
              </p>
            )}
          </Show>
        </div>
      </section>
      <h3>{l.heading}</h3>
      <p>{l.body}</p>
      <Code value={l.code} />
      <div ref={labStart}>
        <Lab lab={labs[l.id]} />
      </div>
      <section ref={quiz} class="quiz">
        <strong>QUICK QUIZ</strong>
        <h3>{l.question}</h3>
        <For each={l.options}>
          {(option, i) => (
            <button
              aria-pressed={answer() === i()}
              onClick={() => {
                setAnswer(i());
                if (i() === l.answer) complete();
              }}
            >
              {option}
            </button>
          )}
        </For>
        <p aria-live="polite">
          {answer() !== undefined &&
            (answer() === l.answer
              ? "정답입니다. 학습 완료! "
              : "다시 생각해 보세요. ") + l.why}
        </p>
      </section>
      <footer>
        {idx > 0 && <a href={"#" + lessons[idx - 1].id}>이전 단원</a>}
        <a href={"#" + lessons[(idx + 1) % 10].id}>
          {idx === 9 ? "처음으로" : "다음 단원"} <ArrowRight />
        </a>
      </footer>
    </div>
  );
}
render(App, document.getElementById("root"));

import learningResources from "@/data/learning-resources.json";
import { BrandMark } from "./brand-mark";

type Props = {
  onOpenHelp: () => void;
};

function ExternalLinkIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 12"
      className="h-2.5 w-2.5 shrink-0 opacity-50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
    >
      <path
        d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteFooter({ onOpenHelp }: Props) {
  return (
    <footer className="relative z-10 mt-14 bg-[#0b0b0c] text-white sm:mt-16">
      <div className="mx-auto w-full max-w-6xl px-4 pt-16 pb-28 sm:px-6 sm:pt-20 sm:pb-12 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.24em] text-white/55 uppercase">
              Learning Resources
            </p>
            <h2
              id="learning-resources-title"
              className="mt-3 text-[26px] font-bold tracking-tight text-white sm:text-[30px]"
            >
              {learningResources.title}
            </h2>
          </div>
          <p className="max-w-md text-[12px] leading-relaxed text-white/55 sm:text-right">
            {learningResources.description}
          </p>
        </div>

        <nav
          aria-labelledby="learning-resources-title"
          className="mt-10 grid grid-cols-2 gap-x-6 gap-y-9 sm:grid-cols-3 lg:grid-cols-5"
        >
          {learningResources.groups.map((group) => (
            <div key={group.title}>
              <h3 className="text-[11.5px] font-semibold tracking-wide text-white/55">
                {group.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.url}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[13px] leading-5 text-white/75 underline decoration-transparent underline-offset-4 transition-colors hover:text-white hover:decoration-white/35"
                    >
                      {link.name}
                      <ExternalLinkIcon />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-14 flex flex-col gap-5 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={28} />
            <div>
              <p className="text-[13px] font-semibold tracking-tight text-white">WeTask</p>
              <p className="text-[11.5px] text-white/55">不知道做什么时，上 WeTask</p>
            </div>
          </div>
          <div className="text-[11.5px] leading-relaxed text-white/55 sm:text-right">
            <p>免费 · 无广告 · 无追踪 · 无需注册</p>
            <p>数据只保存在当前浏览器，不上传任何内容</p>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 sm:justify-end">
              <button
                type="button"
                onClick={onOpenHelp}
                className="font-medium text-white/75 underline decoration-white/25 underline-offset-4 transition hover:text-white"
              >
                使用说明与快捷键
              </button>
              <a
                href="#top"
                className="font-medium text-white/75 underline decoration-white/25 underline-offset-4 transition hover:text-white"
              >
                回到顶部 ↑
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

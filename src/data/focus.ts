import type { TaskList } from "./types";

/** 专注与心情：让脑子从噪声里退出来一会儿，3 分钟就够。 */
export const focus: TaskList = {
  id: "focus",
  name: "专注",
  short: "静",
  icon: "🧘",
  color: "#8B5CF6",
  blurb: "心烦、拖延、坐不住时，先做一件很小的事",
  tasks: [
    {
      id: "focus-01",
      title: "慢慢做 10 次深呼吸",
      estMin: 3,
      hint: "吸 4 秒、呼 6 秒，数到 10 结束",
    },
    { id: "focus-02", title: "闭眼安静坐 3 分钟，只数自己的呼吸", estMin: 3 },
    { id: "focus-03", title: "离开屏幕，看远处 5 分钟", estMin: 5 },
    {
      id: "focus-04",
      title: "选一页作业，定 15 分钟计时器，铃响才停笔",
      estMin: 15,
      hint: "先写「这 15 分钟只做：___」再开始",
    },
    {
      id: "focus-05",
      title: "写下现在脑子里的 5 件事",
      estMin: 10,
      hint: "每件标「现在做」或「以后做」",
    },
    { id: "focus-06", title: "写下 3 件今天开心或想感谢的小事", estMin: 6 },
    { id: "focus-07", title: "写下今天最想完成的一件事", estMin: 3 },
    { id: "focus-08", title: "记录此刻的 3 个感受", estMin: 5, hint: "开心、生气、累都可以写" },
    { id: "focus-09", title: "读一页喜欢的书，说出 1 句最喜欢的句子", estMin: 8 },
    { id: "focus-10", title: "写 3 行昨天复盘：做了什么 / 卡在哪 / 今天先做哪步", estMin: 12 },
    {
      id: "focus-11",
      title: "睡前说出 1 件今天的好事和 1 个想感谢的人",
      estMin: 5,
      hint: "说给家人听，说完就关灯",
    },
    {
      id: "focus-12",
      title: "写下「我生气时可以做的 3 件事」，贴在门后",
      estMin: 8,
      hint: "比如喝水、数到 10、找家人说",
    },
    { id: "focus-13", title: "把明天要做的事说给家人听", estMin: 6 },
    { id: "focus-14", title: "对自己说 3 句「我可以」", estMin: 3, hint: "说出口，不要在心里说" },
  ],
};

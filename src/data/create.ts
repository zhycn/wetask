import type { TaskList } from "./types";

/** 创作：动手做一个小东西，做完能拿给家人看。 */
export const create: TaskList = {
  id: "create",
  name: "创作",
  short: "创",
  icon: "✍️",
  color: "#F43F5E",
  blurb: "给自己 10 分钟，动手做出一个小东西",
  tasks: [
    { id: "create-01", title: "画一幅画送给家人", estMin: 20, hint: "画完讲一讲画里的人是谁" },
    { id: "create-02", title: "做一张手工贺卡", estMin: 20, hint: "写上给谁、祝福什么" },
    {
      id: "create-03",
      title: "把今天的事画成 4 格小漫画",
      estMin: 20,
      hint: "第一格写「今天我…」",
    },
    { id: "create-04", title: "用完一盒橡皮泥捏一个动物", estMin: 10 },
    {
      id: "create-05",
      title: "按图纸搭到第 10 步",
      estMin: 20,
      hint: "只做 10 步，剩下的留到下次",
    },
    { id: "create-06", title: "拼完拼图的外圈", estMin: 20, hint: "先把四条边找出来" },
    { id: "create-07", title: "折一只纸飞机，试飞 3 次", estMin: 8, hint: "记下哪一种折法飞得远" },
    {
      id: "create-08",
      title: "画一张想做的小东西的草图",
      estMin: 12,
      hint: "标上名字和它有什么用",
    },
    { id: "create-09", title: "把 1 首儿歌配上动作跳一遍", estMin: 10 },
    { id: "create-10", title: "用 3 句话记下一个新点子", estMin: 8 },
    {
      id: "create-11",
      title: "给自己的画写 3 句话介绍",
      estMin: 10,
      hint: "画的是什么、为什么画、最满意哪一笔",
    },
    {
      id: "create-12",
      title: "拍 1 张主体清楚的照片给家人看",
      estMin: 8,
      hint: "主体放中间，光从侧面来",
    },
  ],
};

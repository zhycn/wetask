import type { TaskList } from "./types";

/** 生活：自己的事自己做，顺手就能收拾好一件。 */
export const life: TaskList = {
  id: "life",
  name: "生活",
  short: "生",
  icon: "🧺",
  color: "#F59E0B",
  blurb: "把自己的小环境恢复一点秩序，心情会跟着好",
  tasks: [
    { id: "life-01", title: "整理自己的书桌", estMin: 8, hint: "桌面只留正在用的东西" },
    { id: "life-02", title: "收拾书包，把明天的课本放进去", estMin: 6 },
    { id: "life-03", title: "拿起水杯喝水，再走两圈", estMin: 3 },
    { id: "life-04", title: "洗干净自己的碗和杯子，倒扣在沥水架上", estMin: 8 },
    {
      id: "life-05",
      title: "把房间窗户打开 10 分钟，再关上",
      estMin: 3,
      hint: "够不到窗户就请家长帮忙",
    },
    { id: "life-06", title: "清空一个抽屉，丢掉 3 样不用的，其余放回", estMin: 15 },
    { id: "life-07", title: "丢掉 3 件不需要的东西", estMin: 10, hint: "拿不准的先问家长" },
    { id: "life-08", title: "给植物浇水", estMin: 3, hint: "每盆浇到托盘见水就停" },
    { id: "life-09", title: "把明天要穿的衣服准备好", estMin: 5 },
    {
      id: "life-10",
      title: "起床后叠好被子，把睡衣放到枕头下",
      estMin: 3,
      hint: "坐起→下床→叠被，三步连着做完",
    },
    {
      id: "life-11",
      title: "计时刷满 2 分钟牙，再把牙刷放回杯子",
      estMin: 3,
      hint: "用沙漏或手机计时，刷满才停",
    },
    {
      id: "life-12",
      title: "用 20 分钟吃完一顿饭，吃完把自己的碗筷端到水池",
      estMin: 20,
      hint: "不看电视，不玩玩具，由家长按停计时",
    },
    {
      id: "life-13",
      title: "晚上 21:00 前收好玩具，再去洗漱",
      estMin: 6,
      hint: "看钟：长针指到 12 就停手",
    },
    { id: "life-14", title: "睡前自己把玩具收进箱子", estMin: 6 },
    { id: "life-15", title: "自己穿好衣服，把睡衣叠好放枕头下", estMin: 5 },
    { id: "life-16", title: "饭前帮家里摆好碗筷", estMin: 5, hint: "一人一双筷子一个碗，数一遍" },
    { id: "life-17", title: "擦干净餐桌，摸上去不粘手", estMin: 8, hint: "先擦桌面，再擦桌腿" },
    { id: "life-18", title: "把垃圾袋拎到楼下垃圾桶", estMin: 5, hint: "路上注意车，家长知道你去" },
    { id: "life-19", title: "自己洗一双袜子", estMin: 10, hint: "重点搓袜尖和袜跟" },
    { id: "life-20", title: "自己系好鞋带，让家长检查一次", estMin: 3 },
  ],
};

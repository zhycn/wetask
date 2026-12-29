import type { TaskList } from "./types";

/** 陪伴与好脾气：把注意力交给身边的人，3 分钟也算数。 */
export const family: TaskList = {
  id: "family",
  name: "陪伴",
  short: "伴",
  icon: "🫶",
  color: "#14B8A6",
  blurb: "关系不靠大场面，靠这些很小但真的在场",
  tasks: [
    { id: "family-01", title: "对家人说 1 句谢谢", estMin: 3 },
    { id: "family-02", title: "抱一抱家人", estMin: 3 },
    { id: "family-03", title: "给家人倒杯水", estMin: 3 },
    {
      id: "family-04",
      title: "给家人写一张小纸条",
      estMin: 5,
      hint: "写上想说的一句话，放到对方桌上",
    },
    { id: "family-05", title: "问家人今天过得怎么样，听完再说自己", estMin: 5 },
    {
      id: "family-06",
      title: "给家人讲今天最开心的一件事",
      estMin: 8,
      hint: "讲清什么时候、和谁、发生了什么",
    },
    {
      id: "family-07",
      title: "用「我想要…因为…」说出一件想要的东西",
      estMin: 3,
      hint: "先说想要什么，再说为什么",
    },
    {
      id: "family-08",
      title: "着急时先做 5 次深呼吸，再说想要什么",
      estMin: 3,
      hint: "吸气数 4 下，呼气数 6 下",
    },
    {
      id: "family-09",
      title: "把「生气时先数到 10」写在小卡片上，贴在书桌",
      estMin: 5,
      hint: "写完念一遍给家人听",
    },
    { id: "family-10", title: "和家人一起读 10 分钟书", estMin: 10 },
    { id: "family-11", title: "和家人一起擦干净餐桌，把椅子推到桌下", estMin: 10 },
    {
      id: "family-12",
      title: "和家人一起做一道菜：洗、切、炒，做完擦干净灶台",
      estMin: 25,
      hint: "选 3 步以内的菜，比如番茄炒蛋",
    },
    { id: "family-13", title: "和家人下 1 盘飞行棋", estMin: 15, hint: "约好一盘就结束，不追加" },
    { id: "family-14", title: "和家人一起散步 20 分钟", estMin: 20, hint: "路上聊一件今天的事" },
    {
      id: "family-15",
      title: "给爷爷奶奶或外公外婆打个电话",
      estMin: 8,
      hint: "问 3 句：吃饭了吗、今天做什么、身体好吗",
    },
    { id: "family-16", title: "拍一张全家福", estMin: 5, hint: "让家长把照片发给家人" },
    { id: "family-17", title: "吃饭前把手机和平板放到客厅，吃完再拿回", estMin: 3 },
  ],
};

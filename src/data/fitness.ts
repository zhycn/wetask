import type { TaskList } from "./types";

/** 运动：不用器材、客厅或楼下就能开始的短动作。 */
export const fitness: TaskList = {
  id: "fitness",
  name: "运动",
  short: "动",
  icon: "🏃",
  color: "#10B981",
  blurb: "坐久了先动 3 分钟，脑子会清醒一点",
  tasks: [
    { id: "fit-01", title: "拉伸 5 分钟", estMin: 5, hint: "颈、肩、腰、腿各 1 分钟" },
    { id: "fit-02", title: "做 20 个深蹲", estMin: 4, hint: "膝盖对着脚尖，慢慢起落" },
    { id: "fit-03", title: "原地开合跳 50 次", estMin: 3 },
    { id: "fit-04", title: "做 2 组靠墙静蹲，每组 1 分钟", estMin: 3 },
    { id: "fit-05", title: "做 10 个对墙俯卧撑", estMin: 4, hint: "手撑墙面，身体一条直线" },
    {
      id: "fit-06",
      title: "做 3 组跪姿平板支撑，每组 10 秒",
      estMin: 4,
      hint: "膝盖着地也算，别塌腰",
    },
    { id: "fit-07", title: "跳绳 100 个", estMin: 5, hint: "分 4 次跳完也可以" },
    { id: "fit-08", title: "拍球 100 下", estMin: 6 },
    { id: "fit-09", title: "单脚站立，各 20 秒", estMin: 3, hint: "站不稳可以先扶着墙" },
    { id: "fit-10", title: "到户外跑跑跳跳 15 分钟", estMin: 15, hint: "在家长看得见的地方" },
    { id: "fit-11", title: "爬 3 层楼梯，上下各一趟", estMin: 5 },
    { id: "fit-12", title: "跟做 10 分钟儿童操", estMin: 10, hint: "固定用同一个视频，收藏好" },
    { id: "fit-13", title: "跟练 20 分钟儿童瑜伽", estMin: 20 },
    { id: "fit-14", title: "课间做 3 分钟眼保健操", estMin: 3 },
    { id: "fit-15", title: "骑车或轮滑 20 分钟", estMin: 20, hint: "戴好护具，家长在旁边" },
    { id: "fit-16", title: "做 15 个仰卧起坐", estMin: 5, hint: "屈膝，手放耳边，不抱头" },
    { id: "fit-17", title: "玩 10 分钟追逐游戏", estMin: 10, hint: "找同伴一起，注意别撞到人" },
  ],
};

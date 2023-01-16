//格式化时间戳 yyyy-MM-dd hh:mm:ss
export function dateFormate(date, formate) {
  const dic = {
    "M+" : date.getMonth()+1,                 //月份
    "d+" : date.getDate(),                    //日
    "h+" : date.getHours(),                   //小时
    "m+" : date.getMinutes(),                 //分
    "s+" : date.getSeconds(),                 //秒
    "q+" : Math.floor((date.getMonth()+3)/3), //季度
    "S"  : date.getMilliseconds()             //毫秒
  }
  if(/(y+)/.test(formate))
    formate=formate.replace(RegExp.$1, (date.getFullYear()+"").substr(4 - RegExp.$1.length))
  for(const k in dic)
    if(new RegExp("("+ k +")").test(formate))
      formate = formate.replace(RegExp.$1, (RegExp.$1.length==1) ? (dic[k]) : (("00"+ dic[k]).substr((""+ dic[k]).length)))
  return formate
}

//根据时间得出星期几
export function getweekday(date) {
  let weekArray = new Array("日", "一", "二", "三", "四", "五", "六")
  //注意此处必须是先new一个Date
  let week = weekArray[new Date(date).getDay()]
  return week
}

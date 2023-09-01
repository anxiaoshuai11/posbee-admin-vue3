// 权限控制 ---- 提示
import $store from "@/store/index";
const { switchPermission } = $store.state.user;
export function permissionIntercept(routeName) {
    window.console.log(routeName)
  let isLimit = false;
  if (routeName.includes('wait')) {
    if (switchPermission.waitList === 0) isLimit = true;
  }else if (routeName.includes('pre')) {
    if (switchPermission.reservation === 0) isLimit = true;
  }else if (routeName.includes('product')) {
    if (switchPermission.onlineOrdering === 0) isLimit = true;
  }else if (routeName.includes('order')) {
    if (switchPermission.onlineOrdering === 0) isLimit = true;
  }
  if (isLimit) {
    this.$message.error(this.$t('The relevant functions have not been activated yet. If you have any questions, please contact customer service.'))
  }
  return isLimit;
}

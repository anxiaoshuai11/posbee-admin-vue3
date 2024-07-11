// 权限控制 ---- 提示
import $store from '@/store/index';
const { switchPermission } = $store.state.user;
export function permissionIntercept(routeName) {
    let isLimit = false;
    if (routeName.includes('wait')) {
        if (switchPermission.waitList === 0) isLimit = true;
    } else if (routeName.includes('pre')) {
        if (switchPermission.reservation === 0) isLimit = true;
    } else if (routeName.includes('product')) {
        //菜单
        const flag = switchPermission.onlineOrdering || switchPermission.posEnable || switchPermission.kioskEnable || switchPermission.thirdParty;
        if (!flag) isLimit = true;
    } else if (routeName.includes('order')) {
        //订单
        const flag = switchPermission.onlineOrdering || switchPermission.posEnable || switchPermission.kioskEnable || switchPermission.thirdParty;
        if (!flag) isLimit = true;
    }
    if (isLimit) {
        this.$message.error(this.$t('unopenTips'));
    }
    return isLimit;
}

import { material_printing_list } from '@/api/modules/printer';
import { menu_others_list, menu_others_menu_all_list } from '@/api/modules/product';
import { mapState } from 'vuex';

export default {
    data() {
        return {
            // 弹框加载状态
            modalLoading: false,
            // 分组弹框数据
            GroupingModalData: [],
            // 口味加料分组数据
            flavorGrouping: [],
            // 餐品分组数据
            meaGrouping: []
        };
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        // 获取餐品分组弹窗数据
        async getMealGroupingData() {
            // 请求参数
            // menuType 菜单类别 1店内菜单 2店内菜单LH 3线上菜单 4线上LH
            const data = { merchantId: this.merchantDetail.merchantId, isContainDel: true, menuType: 1 };

            // 发送获取餐品分组请求
            await this.fetchData(async () => {
                const res = await menu_others_menu_all_list(data);
                this.meaGrouping = res;
            });
        },
        // 获取口味加料分组弹框数据
        async getFlavorGroupingData() {
            // 请求参数
            const data = { merchantId: this.merchantDetail.merchantId, isContainDel: true };

            //  发送获取口味加料分组请求
            await this.fetchData(async () => {
                const res = await material_printing_list(data);
                // 初始化弹框数据
                this.flavorGrouping = res;
            });
        },
        // 抽离出加载loading的请求函数
        async fetchData(apiFunction) {
            try {
                // 启动加载动画
                this.modalLoading = true;

                // 执行请求函数
                await apiFunction();
            } catch (error) {
                console.log(error);
            } finally {
                // 关闭加载动画
                this.modalLoading = false;
            }
        }
    }
};

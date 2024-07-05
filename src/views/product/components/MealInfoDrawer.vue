<template>
    <el-drawer :visible.sync="visible" direction="rtl" :append-to-body="true" :withHeader="false" :show-close="false" custom-class="demo-drawer" size="800">
        <div class="box">
            <!-- Header -->
            <div class="custom-sidebar-header">
                <div class="d-flex" style="gap: 16px">
                    <img v-if="detailData.image" class="picture" :src="detailData.image" alt="" />
                    <div v-else class="picture"></div>
                    <div class="flex-column justify-content-between font-medium-2 font-700">
                        <span>{{ detailData.name }}</span>
                        <span class="color695AFF">{{ setPrice(detailData.mealSpecificationLhList) }}</span>
                    </div>
                </div>
                <feather-icon style="align-self: flex-start" class="cursor-pointer" icon="XIcon" size="24" storke="#000000" @click="visible = false" />
            </div>

            <!-- Body -->
            <SpecificationPrice ref="SpecificationPrice" :initData="detailData" />
            <div class="line mt-24"></div>
            <Charging ref="Charging" :initData="detailData" />
        </div>

        <div class="custom-sidebar-footer">
            <b-button variant="outline-primary" class="resetBtn ws-noWrp cancel-btn" @click="visible = false">
                {{ $t('cancel') }}
            </b-button>
            <b-button variant="primary" class="long-btn" @click="submitFun">
                {{ $t('save') }}
            </b-button>
        </div>
    </el-drawer>
</template>

<script>
import { meal_others_lh_detail, meal_others_lh_update } from '@/api/modules/product';
import SpecificationPrice from './SpecificationPrice.vue';
import Charging from './Charging.vue';
import { mapState } from 'vuex';

export default {
    components: {
        Charging,
        SpecificationPrice
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealId']),
        ...mapState('menuList', ['menuType'])
    },
    data() {
        return {
            detailData: {},
            visible: false
        };
    },
    watch: {
        visible: {
            handler(newVal) {
                if (newVal) {
                    this.getLHMealDetail();
                }
            }
        }
    },
    methods: {
        //获取详情
        getLHMealDetail() {
            const params = {
                mealId: this.mealId,
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId
            };
            meal_others_lh_detail(params).then((res) => {
                this.detailData = res;
            });
        },
        //保存
        submitFun() {
            let hasError = false;
            //规格售价
            let sizeList = JSON.parse(JSON.stringify(this.$refs.SpecificationPrice.sizeList));
            let mealSpecificationLhList = sizeList.map((obj) => {
                if (obj.priceLh === '') {
                    if (!hasError) {
                        // 如果尚未提示过，触发一次提示
                        hasError = true; // 设置为已经提示过
                    }
                    return; // 终止当前迭代
                }
                obj.priceLh = obj.priceLh * 100;
                return obj;
            });
            if (hasError) {
                return;
            }
            //口味加料库
            let materialAssLhList = this.$refs.Charging.materialAssLhList;
            const params = {
                mealId: this.mealId,
                menuType: this.menuType,
                merchantId: this.merchantDetail.merchantId,
                materialAssLhList,
                mealSpecificationLhList
            };
            meal_others_lh_update(params).then((res) => {
                this.$message.success();
                this.visible = false;
                this.$store.dispatch('mealList/getMealList');
            });
        },
        //价格
        setPrice(list) {
            if (!list?.length) {
                return '--';
            }
            let price = '';
            // 初始化最低价和最高价
            let minPrice = list[0].priceLh;
            let maxPrice = list[0].priceLh;
            // 遍历数组更新最低价和最高价
            list.forEach((item) => {
                if (item.priceLh < minPrice) {
                    minPrice = item.priceLh;
                }
                if (item.priceLh > maxPrice) {
                    maxPrice = item.priceLh;
                }
            });
            if (minPrice === maxPrice) {
                price = `$${Number(minPrice)}`;
            } else {
                price = `$${Number(minPrice)}起`;
            }
            return price;
        }
    }
};
</script>

<style lang="scss" scoped>
.box {
    padding: 24px 36px 70px 36px;
}

.custom-sidebar-header {
    width: 100%;
    height: fit-content;
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e6e6e6;
    padding-bottom: 24px;
}

.custom-sidebar-footer {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    height: 60px;
    background-color: #efefef;
    padding: 10px 36px;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 20px;
}
.long-btn {
    width: 500px;
}
.picture {
    width: 100px;
    height: 100px;
}
</style>

<template>
    <Modal v-model="visible" title="Order Summary" :titleClass="['modal-title']" :showBtn="false" :mode="false">
        <template #content>
            <div class="modal-content">
                <div class="scroll-content">
                    <template v-for="meal in itemInfos" :key="meal.mealId">
                        <div class="item-wrp" v-if="meal.dishType !== 1">
                            <div class="meal">{{ meal.goodsName }}</div>
                            <div class="modifier">{{ meal.skuName }}</div>
                            <div class="modifier" v-for="(modifier, index) in meal.attrItems" :key="index">{{ modifier.num }} * {{ modifier.name }}</div>
                            <div class="footer">
                                <div class="price">${{ meal.sumPrice }}</div>
                                <div class="count">×{{ meal.quantity }}</div>
                            </div>
                        </div>
                    </template>
                </div>
            </div>
        </template>
    </Modal>
</template>

<script>
export default {
    name: 'PosItemsModal',
    props: {
        itemInfos: {
            type: Array,
            default: () => []
        }
    },
    data() {
        return {
            visible: false
        };
    }
};
</script>

<style scoped lang="scss">
:deep(.modal-title) {
    font-weight: 400;
    font-size: 14px;
    color: #666666;
}
.modal-content {
    width: 100%;
    padding: 0 15px;
    box-sizing: border-box;
    .scroll-content {
        width: 100%;
        max-height: 70vh;
        overflow-y: auto;
    }
    .item-wrp {
        border-top: 1px dashed #dfdfdf;
        padding-top: 10px;
        padding-bottom: 10px;
        .meal {
            font-size: 14px;
            font-weight: bold;
            color: #000000;
        }
        .modifier {
            color: #666666;
            margin-top: 5px;
            font-size: 12px;
        }
        .footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
        }
        .price {
            color: #f55a56;
            font-weight: bold;
            margin-top: 5px;
            font-size: 14px;
        }
        .count {
            color: #000000;
            font-size: 14px;
        }
    }
}
</style>

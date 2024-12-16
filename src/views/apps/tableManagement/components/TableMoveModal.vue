<template>
    <Modal v-model="visible" :title="title" size="lg" :confirm-text="$t('confirmBtn')" @confirm="$emit('confirm', selectedArea.areaId)" @cancel="cancel">
        <b-row class="d-flex justify-content-center align-items-center py-40">
            <b-col lg="9" md="10" sm="12">
                <b-row>
                    <b-col lg="12" md="12" sm="12">
                        <div class="batchWrp py-20" v-if="moveList.length > 1">{{ langReplace($t('selectTableNum'), [moveList.length]) }}</div>
                        <div class="d-flex py-12 px-20 singleWrp" v-if="moveList.length === 1">
                            <img class="icon-table" src="@/assets/image/svg/icon-table.svg" alt="" />
                            <div class="px-20">
                                <div class="font-weight-bolder">{{ moveList[0].name }}</div>
                                <div class="mt-8">{{ $t('seats') }}：{{ moveList[0].peopleNumber }}</div>
                            </div>
                        </div>
                    </b-col>
                </b-row>
                <b-row class="mt-40">
                    <b-col lg="12" md="12" sm="12">
                        <div class="mb-8">{{ $t('moveTo') }}</div>
                        <v-select v-model="selectedArea" :options="areaList" label="name" :clearable="false" :placeholder="$t('selectArea')" />
                    </b-col>
                </b-row>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
export default {
    props: {
        //移动桌台列表
        moveList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        //所有区域
        areaList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        //当前区域
        activeArea: {
            type: Number,
            default: null
        }
    },
    data() {
        return {
            visible: false,
            selectedArea: {}, //选中区域
            title: ''
        };
    },
    watch: {
        activeArea: {
            handler(newVal) {
                this.selectedArea = newVal;
            },
            immediate: true,
            deep: true
        },
        moveList: {
            handler(newVal) {
                this.title = newVal.length > 1 ? this.$t('batchMoveTable') : this.$t('moveTable');
            },
            deep: true
        }
    },
    methods: {
        //取消
        cancel() {
            this.visible = false;
            this.selectedArea = this.activeArea;
        }
    }
};
</script>

<style lang="scss" scoped>
.batchWrp {
    width: 100%;
    border-bottom: 1px solid #d8d6de;
}
.singleWrp {
    width: 100%;
    background-color: #fbfaff;

    .icon-table {
        width: 40px;
        height: 40px;
    }
}
</style>

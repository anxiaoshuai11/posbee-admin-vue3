<template>
    <!--到达状态-->
    <Modal v-model="visible" :title="$t('arrivalState')" size="md" @confirm="confirm" @cancel="visible = false">
        <b-row class="mb-40 mt-40">
            <b-col class="d-flex justify-content-center">
                <div
                    class="arrival d-flex justify-content-center align-items-center"
                    :class="item.active ? 'arrival-active' : ''"
                    @click="arrivalClick(index)"
                    v-for="(item, index) in arrivalArr"
                    :key="index"
                >
                    {{ item.text }}
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
//到达状态选择弹窗
export default {
    props: {
        status: {
            type: [String, Number],
            default: ''
        }
    },
    data() {
        return {
            visible: false,
            arrivalArr: [
                //全部到达
                { status: '5', text: this.$t('allArrive'), active: false },
                //部分到达
                { status: '4', text: this.$t('partArrive'), active: false },
                //未到达
                { status: '1', text: this.$t('notArrived'), active: false }
            ]
        };
    },
    watch: {
        visible(newVal) {
            if (!newVal) {
                this.arrivalArr = this.arrivalArr.map((item) => {
                    item.active = false;
                    return item;
                });
                return;
            }
            this.arrivalArr = this.arrivalArr.map((item) => {
                item.active = false;
                if (item.status == this.status) {
                    item.active = true;
                }
                return item;
            });
        }
    },
    methods: {
        arrivalClick(index) {
            this.arrivalArr = this.arrivalArr.map((item, i) => {
                item.active = false;
                if (index === i) {
                    item.active = true;
                }
                return item;
            });
        },
        confirm() {
            let obj = this.arrivalArr.find((item) => item.active);
            this.$emit('confirm', obj.status);
        }
    }
};
</script>

<style lang="scss" scoped>
.arrival {
    width: 35%;
    height: 3.5rem;
    border: 1px solid #e6e6e6;
    border-radius: 0.28rem;
    cursor: pointer;
}
.arrival ~ .arrival {
    margin-left: 1rem;
}
.arrival-active {
    background-color: #31c989;
    border: 1px solid #31c989;
    color: #ffffff;
}
</style>

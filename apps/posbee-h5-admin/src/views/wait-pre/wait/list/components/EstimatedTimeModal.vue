<template>
    <!--预估时长-->
    <Modal v-model="visible" :title="$t('estimatedTime')" size="md" @confirm="confirmBtn" @cancel="visible = false">
        <b-row class="mb-40 mt-20 d-flex justify-content-center">
            <b-col lg="10" md="10" sm="10" class="d-flex flex-wrap">
                <div
                    class="arrival d-flex justify-content-center align-items-center mt-24"
                    :class="item.active ? 'arrival-active' : ''"
                    @click="arrivalClick(index)"
                    v-for="(item, index) in timeOptions"
                    :key="index"
                >
                    {{ item.text }}
                </div>
            </b-col>
        </b-row>
    </Modal>
</template>

<script>
import { get_setting_timer, wait_timer_again } from '@/api/modules/wait';
import { mapState } from 'vuex';
export default {
    props: {
        curItem: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            visible: false,
            timeOptions: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        curItem(newVal) {
            let timeStart = JSON.parse(newVal.timeStart);
            this.timeOptions = this.timeOptions.map((item) => {
                item.active = false;
                if (item.id === timeStart?.id) {
                    item.active = true;
                }
                return item;
            });
        }
    },
    mounted() {
        get_setting_timer({
            merchantId: this.userInfo.merchantId
        }).then((res) => {
            let arr = JSON.parse(res) || [];
            this.timeOptions = arr.map((item) => {
                item.active = false;
                return item;
            });
        });
    },
    methods: {
        arrivalClick(index) {
            this.timeOptions = this.timeOptions.map((item, i) => {
                item.active = false;
                if (index === i) {
                    item.active = true;
                }
                return item;
            });
        },
        confirmBtn() {
            let timeStart = this.timeOptions.find((item) => item.active);
            wait_timer_again({
                waitId: this.curItem.waitId,
                merchantId: this.userInfo.merchantId,
                timeStart
            }).then(() => {
                this.visible = false;
                this.$message.success();
            });
        }
    }
};
</script>

<style lang="scss" scoped>
.arrival {
    width: 8rem;
    height: 3.5rem;
    border: 1px solid #e6e6e6;
    border-radius: 0.28rem;
    cursor: pointer;
    margin-right: 1rem;
}
.arrival ~ .arrival {
}
.arrival-active {
    background-color: #31c989;
    border: 1px solid #31c989;
    color: #ffffff;
}
</style>

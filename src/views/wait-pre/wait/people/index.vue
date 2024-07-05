<template>
    <div class="default-card p-40 p-sm-32 p-xs-28">
        <PcSet :peopleSet="peopleSet" v-if="screenWidth > 480"></PcSet>
        <MobileSet :peopleSet="peopleSet" v-else></MobileSet>
        <!--是否确认要删除该人数规模-->
    </div>
</template>

<script>
import { wait_setting_party, get_wait_setting_party } from '@/api/modules/wait';
import { mapState } from 'vuex';
import PcSet from './componets/pcSet';
import MobileSet from './componets/MobileSet';
export default {
    components: {
        PcSet,
        MobileSet
    },
    data() {
        return {
            peopleSet: [
                { tableName: 'small', serialName: 'A', minNum: 1, maxNum: 2, residueTableEnable: false, residueTableNum: 0 },
                { tableName: 'medium', serialName: 'B', minNum: 3, maxNum: 4, residueTableEnable: false, residueTableNum: 0 },
                { tableName: 'large', serialName: 'C', minNum: 6, maxNum: 8, residueTableEnable: false, residueTableNum: 0 }
            ],
            curIndex: 0,
            screenWidth: 0
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    mounted() {
        this.screenWidth = document.body.clientWidth;
        get_wait_setting_party({
            merchantId: this.userInfo.merchantId
        }).then((res) => {
            if (res?.length) {
                this.peopleSet = res.map((item) => {
                    item.tableName = item.partyTypeName;
                    return item;
                });
            }
        });
    }
};
</script>

<style lang="scss" scoped></style>

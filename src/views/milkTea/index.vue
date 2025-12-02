<template>
    <div class="milk-tea">
        <div class="d-flex justify-content-between align-items-center">
            <h2 class="title">{{ $t('interdeviceList') }}</h2>
        </div>
        <div class="contents">
            <div class="image" @click="goSetting('ZEEWAY')">
                <div class="title" :class="{ 'not-related': !zeewayStatus, 'have-related': zeewayStatus }">{{ !zeewayStatus ? $t('waitSetting') : $t('haveSetting') }}</div>
                <img style="width: 100px" src="@/assets/image/svg/milk-setting-mimap.svg" alt="" />
                <div class="name">{{ $t('smartBubbleTeaMachineMimap') }}</div>
                <div class="tip">{{ $t('smartBubbleTeaMachineMimapTip') }}</div>
            </div>
            <div class="image" @click="goSetting('HH007')">
                <div class="title" :class="{ 'not-related': !hh007Status, 'have-related': hh007Status }">{{ !hh007Status ? $t('waitSetting') : $t('haveSetting') }}</div>
                <img src="@/assets/image/svg/milk-setting.svg" alt="" />
                <div class="name">{{ $t('smartBubbleTeaMachine') }}</div>
                <div class="tip">{{ $t('smartBubbleTeaMachineTip') }}</div>
            </div>
        </div>
    </div>
</template>

<script>
import { get_milk_tea_setting_status } from '@/api/modules/bubble';
import { mapState } from 'vuex';
export default {
    name: 'MilkTea',
    data() {
        return {
            zeewayStatus: 0,
            hh007Status: 0
        };
    },
    created() {
        this.getSetting();
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        goSetting(string) {
            this.$router.push(`/milkTea/setting/${string}`);
        },
        getSetting() {
            const merchantId = this.merchantDetail.merchantId;
            get_milk_tea_setting_status({
                merchantId
            })
                .then((res) => {
                    // 使用 status 字段判断状态
                    this.zeewayStatus = res.machineType == 2 && res.isOpen == 1 ? 1 : 0;
                    this.hh007Status = res.machineType == 1 && res.isOpen == 1 ? 1 : 0;
                })
                .catch((error) => {
                    console.error('获取设备状态失败:', error);
                });
        }
    }
};
</script>

<style lang="scss" scoped>
.title {
    font-weight: bold;
    font-size: 24px;
}
.milk-tea {
    display: flex;
    flex-direction: column;
    height: 80vh;

    .contents {
        width: 100%;
        height: 100%;
        background-color: #fff;
        padding: 40px;
        margin-top: 10px;
        display: flex;
        gap: 20px;
        .image {
            width: 300px;
            height: 338px;
            position: relative;
            border: 1px solid #e6e6e6;
            display: flex;
            align-items: center;
            flex-direction: column;
            cursor: pointer;
            padding: 20px;
            img {
                width: 80px;
                height: 80px;
            }
            .name {
                margin-top: 20px;
                font-size: 18px;
                font-weight: 600;
                text-align: center;
            }
        }
        .title {
            position: absolute;
            top: 0;
            right: 0;
            padding: 3px 10px;
            font-size: 12px;
        }
        .tip {
            font-size: 14px;
            color: #999;
            margin-top: 5px;
        }
    }
}

.not-related {
    color: #666666;
    background-color: #e6e6e6;
}
.have-related {
    color: #fff;
    background-color: #31c989;
}
</style>

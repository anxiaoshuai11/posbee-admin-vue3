<template>
    <div class="milk-tea">
        <div class="d-flex justify-content-between align-items-center">
            <h2 class="title">{{ $t('interdeviceList') }}</h2>
        </div>
        <div class="contents">
            <div class="image" @click="goSetting">
                <div class="title" :class="{ 'not-related': !data.status, 'have-related': data.status }">{{ !data.status ? $t('waitSetting') : $t('haveSetting') }}</div>
                <img src="@/assets/image/svg/milk-setting.svg" alt="" />
                <div class="name">{{ $t('smartBubbleTeaMachine') }}</div>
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
            data: {
                status: 0
            }
        };
    },
    created() {
        this.getSetting();
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        goSetting() {
            this.$router.push('/milkTea/setting');
        },
        getSetting() {
            const data = {
                merchantId: this.merchantDetail.merchantId
            };
            get_milk_tea_setting_status(data).then((res) => {
                this.data = res;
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
        .image {
            width: 200px;
            height: 200px;
            position: relative;
            border: 1px solid #e6e6e6;
            display: flex;
            justify-content: center;
            align-items: center;
            flex-direction: column;
            cursor: pointer;
            img {
                width: 80px;
                height: 80px;
            }
            .name {
                margin-top: 30px;
                font-size: 16px;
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

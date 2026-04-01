<template>
    <div class="nearby" role="button" @click="onclick">
        <!-- <img class="liner" src="@/assets/images/address/line.png" alt="" /> -->
        <!-- <div class="nearby--imageWrp">
            <img class="icon" src="../../../assets/images/address/icon_nearby.png" alt="nearby" />
        </div> -->
        <div class="nearby--contentWrp">
            <div class="nearby--contentWrp-title">{{ $t('nearbyAddresses') }}</div>
            <div class="nearby--contentWrp-remrk">{{ nearby.formatted_address }}</div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        nearby: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    methods: {
        onclick() {
            this.$emit('click', this.nearby.place_id);
        }
    }
};
</script>

<style lang="scss" scoped>
.nearby {
    width: 100%;
    min-height: 99px;
    display: flex;
    position: relative;
    &--imageWrp {
        width: 56px;
        height: inherit;
        display: flex;
        align-items: center;
        justify-content: center;

        .icon {
            width: 24px;
            height: 24px;
        }
    }

    &--contentWrp {
        width: calc(100% - 56px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        padding-right: 31px;
        box-sizing: border-box;
        margin-left: 15px;
        &-title {
            font-weight: 600;
            font-size: 16px;
            line-height: 23px;
        }

        &-remrk {
            color: #666666;
            font-weight: 400;
            font-size: 13px;
            line-height: 18px;
            margin-top: 8px;
        }
    }

    .liner {
        width: 100%;
        height: 0.5px;
        position: absolute;
        top: 0;
    }
}
</style>

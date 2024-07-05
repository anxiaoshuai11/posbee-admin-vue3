<template>
    <div>
        <div class="color333 mb-12 font-weight-bolder">{{ $t('downloadApp') }}</div>
        <div class="qrcodeWrp p-20">
            <img class="code" :src="deviceType.appUrl" alt="" />
            <div class="ml-40">
                <!--请选择您的设备类型-->
                <div class="color333">{{ $t('selectDeviceType') }}</div>
                <div class="d-flex mt-12 mb-12">
                    <b-form-radio v-for="(item, index) in systemTypeOption" :key="index" v-model="systemType" class="mr-20" :name="item.label" :value="item.value">
                        {{ item.label }}
                    </b-form-radio>
                </div>
                <div v-show="systemType === 'ios'" class="remark">
                    <!--方式1: 使用苹果设备扫码安装-->
                    <div class="color999">{{ $t('deviceIOSmodeOne') }}</div>
                    <!--方式2: App Store 搜索 POSBEE POS 下载-->
                    <div class="color999">
                        <span>{{ langReplace($t('deviceIOSmodeTwoTestFlight'), deviceType.label) }}</span>
                    </div>
                </div>
                <div v-show="systemType === 'android'" class="remark">
                    <!--方式1: 使用安卓设备扫码安装-->
                    <div class="color999">{{ $t('deviceAndroidModeOne') }}</div>
                    <div class="mt-12">
                        <!--方式2: -->
                        <span class="color999">{{ $t('deviceAndroidModeTwo') }}</span>
                        <!--下载安装包-->
                        <a style="text-decoration: underline; color: #695aff" :href="deviceType.androidDow">{{ $t('downloadPackage') }}</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        //设备类型
        deviceType: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        this.systemTypeOption = [
            // IOS设备
            { label: this.$t('IOSdevice'), value: 'ios' },
            // 安卓设备
            { label: this.$t('androidDevice'), value: 'android' }
        ];
        return {
            systemType: this.systemTypeOption[0].value
        };
    }
};
</script>

<style lang="scss" scoped>
.qrcodeWrp {
    background-color: #fafbff;
    border-radius: 0.28rem;
    display: flex;
    .code {
        width: 8rem;
        height: 8rem;
        background-color: #e6e6e6;
    }
}
.remark,
.addSuccess {
    div {
        line-height: 2rem;
    }
}
</style>

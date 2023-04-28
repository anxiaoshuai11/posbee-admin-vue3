<template>
    <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <LineTitle :title="$t('orderNoteManage')"></LineTitle>
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('quickNotes') }}</span>
            <b-form-checkbox v-model="waitSwitch" name="check-button" switch inline @change="waitSwitchChange">
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1 mb-2">开启后，顾客直接快速选择备注选项</div>
        <b-form-tags v-model="tagitems" class="mb-2 w-560" placeholder="按回车新建标签" />
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('itemNotes') }}</span>
            <b-form-checkbox v-model="waitSwitch" name="check-button" switch inline @change="waitSwitchChange">
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1">开启后，顾客可以针对每个餐品进行备注</div>
        <b-button class="w-94 mt-2" variant="primary" @click="saveBusinessBtn">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
export default {
    data() {
        return {
            tagitems: ['不辣', '少甜'],
            waitSwitch: true,
        };
    },
    methods: {
        waitSwitchChange() { },
        saveBusinessBtn() { },
    }

}
</script>
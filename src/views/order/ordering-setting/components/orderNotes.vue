<template>
    <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <LineTitle :title="$t('orderNoteManage')"></LineTitle>
        <!-- 快速备注 -->
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('quickNotes') }}</span>
            <b-form-checkbox v-model="fastNoteEnable" switch inline>
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1 mb-2">开启后，顾客直接快速选择备注选项</div>
        <b-form-tags v-show="fastNoteEnable" v-model="fastNoteOption" class="mb-2 w-560" placeholder="按回车新建标签" />
        <!-- 单品备注 -->
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('itemNotes') }}</span>
            <b-form-checkbox v-model="itemNoteEnbale" switch inline>
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1">开启后，顾客可以针对每个餐品进行备注</div>
        <b-button class="w-94 mt-2" variant="primary" @click="saveNoteBtn">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
import {
    order_online_base_post
} from '@/api/modules/order'
import { mapState } from 'vuex'
export default {
    data() {
        return {
            fastNoteEnable: false,
            fastNoteOption: null,
            itemNoteEnbale: false
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        saveNoteBtn() {
            let params = {
                merchantId: this.userInfo.merchantId,
                fastNoteEnable: this.fastNoteEnable ? 1 : 0,
                itemNoteEnbale: this.itemNoteEnbale ? 1 : 0,
                fastNoteOption: JSON.stringify(this.fastNoteOption)
            }
            order_online_base_post({
                ...params
            }).then(res => {
                this.$message.success()
                // this.$parent.getOnlineBaseSet()
            })
        },
    }

}
</script>
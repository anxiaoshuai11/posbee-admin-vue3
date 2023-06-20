<template>
    <div class="default-card mt-12 p-lg-40 p-md-40 p-sm-40 p-xs-28">
        <LineTitle :title="$t('orderNoteManage')"></LineTitle>
        <!-- 快速备注 -->
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('quickNotes') }}</span>
            <b-form-checkbox v-model="fastNoteEnable" :value="1" :unchecked-value="0" switch inline>
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1 mb-2">{{ $t('quickNoteTip') }}</div>
        <b-form-tags v-show="fastNoteEnable" v-model="fastNoteOption" class="mb-2 w-560" :placeholder="$t('enterBackspace')" />


        <!-- 单品备注 -->
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('itemNotes') }}</span>
            <b-form-checkbox v-model="itemNoteEnable" :value="1" :unchecked-value="0" switch inline>
            </b-form-checkbox>
        </div>
        <div class="color999 mt-1">{{ $t('singleNotes') }}</div>
        <b-button class="w-94 mt-2" variant="primary" @click="saveNoteBtn">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
import {
    order_online_base_post,
    online_setting_get
} from '@/api/modules/order'
import { mapState } from 'vuex'
export default {
    data() {
        return {
            fastNoteEnable: 0,
            fastNoteOption: [],
            itemNoteEnable: 0,
            fastNoteOptionVOList: [],

        };
    },

    computed: {
        ...mapState('user', ['userInfo']),
    },
    created() {
        this.getNotes()
    },
    methods: {
        getNotes() {
            let params = {
                merchantId: this.userInfo.merchantId
            }
            online_setting_get(params).then(res => {
                let { fastNoteEnable, itemNoteEnable, fastNoteOptionVOList } = res.onlineOrderBaseSettingVO
                this.fastNoteEnable = fastNoteEnable
                this.itemNoteEnable = itemNoteEnable
                this.fastNoteOptionVOList = fastNoteOptionVOList
                this.fastNoteOption = this.fastNoteOptionVOList.map(item => item.name)
            })
        },


        saveNoteBtn() {
           
            let arr1 = this.fastNoteOption
            let arr2 = this.fastNoteOptionVOList
            let tags = this.trans(arr1, arr2)
            let params = {
                merchantId: this.userInfo.merchantId,
                fastNoteEnable: this.fastNoteEnable,
                itemNoteEnbale:this.itemNoteEnable,
                updateQuickTabsDTOList: tags
            }
            console.log(params, this.fastNoteOption, 'fastNoteOption');
            order_online_base_post({
                ...params
            }).then(res => {
                this.$message.success()
                this.$parent.getOnlineBaseSet()
            })
        },
        trans(arr1, arr2) {
            let arr3 = [];
            for (let i in arr1) {
                let find = false;
                for (let j in arr2) {
                    if (arr1[i] == arr2[j].name) {
                        find = true;
                        arr3.push({
                            tabId: arr2[j].id,
                            name: arr2[j].name,
                            merchantId: this.userInfo.merchantId,
                            type: 1,
                            sort: i
                        });
                    }
                }
                if (!find) {
                    arr3.push({
                        tabId: "",
                        name: arr1[i],
                        merchantId: this.userInfo.merchantId,
                        type: 1,
                        sort: i
                    });
                }
            }
            return arr3;
        }
    }

}
</script>
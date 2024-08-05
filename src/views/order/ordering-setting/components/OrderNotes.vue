<template>
    <div class="default-card mt-12 p-40 p-sm-32 p-xs-28">
        <LineTitle :title="$t('orderNoteManage')"></LineTitle>
        <!-- 快速备注 -->
        <div class="mt-2 d-flex color333 flex-start">
            <span class="mr-1">{{ $t('quickNotes') }}</span>
            <b-form-checkbox v-model="fastNoteEnable" :value="1" :unchecked-value="0" switch inline></b-form-checkbox>
        </div>
        <div class="color999 mt-1 mb-2">{{ $t('quickNoteTip') }}</div>
        <b-form-tags v-show="fastNoteEnable" v-model="fastNoteOption" class="mb-2 w-560 w-xl-560" :tag-validator="validator" @tag-state="onTagState" :placeholder="$t('enterBackspace')"></b-form-tags>
        <!-- 单品备注 -->
        <b-row>
            <b-col lg="3">
                <div class="mt-2 d-flex color333 flex-start">
                    <span class="mr-1">{{ $t('itemNotes') }}</span>
                    <b-form-checkbox v-model="itemNoteEnable" :value="1" :unchecked-value="0" switch inline></b-form-checkbox>
                </div>
                <div class="color999 mt-1">{{ $t('singleNotes') }}</div>
            </b-col>
            <b-col>
                <div class="mt-2 d-flex color333 flex-start">
                    <span class="mr-1">{{ $t('orderRemark') }}</span>
                    <b-form-checkbox v-model="orderNoteEnable" :value="1" :unchecked-value="0" switch inline></b-form-checkbox>
                </div>
                <div class="color999 mt-1">{{ $t('orderRemarkTips') }}</div>
            </b-col>
        </b-row>

        <b-button class="w-94 mt-2" variant="primary" @click="saveNoteBtn" :disabled="isDisabled">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
import { order_online_base_post, online_setting_get } from '@/api/modules/order';
import { mapState } from 'vuex';
export default {
    data() {
        return {
            fastNoteEnable: 0,
            fastNoteOption: [],
            itemNoteEnable: 0,
            fastNoteOptionVOList: [],
            isDisabled: false,
            //订单备注是否开启
            orderNoteEnable: 0
        };
    },

    computed: {
        ...mapState('user', ['userInfo'])
    },
    created() {
        this.getNotes();
    },
    methods: {
        getNotes() {
            let params = {
                merchantId: this.userInfo.merchantId
            };
            online_setting_get(params).then((res) => {
                let { fastNoteEnable, itemNoteEnable, fastNoteOptionVOList } = res.onlineOrderBaseSettingVO;
                this.fastNoteEnable = fastNoteEnable;
                this.itemNoteEnable = itemNoteEnable;
                this.fastNoteOptionVOList = fastNoteOptionVOList;
                this.orderNoteEnable = res.onlineOrderBaseSettingVO?.orderNoteEnable;
                this.fastNoteOption = this.fastNoteOptionVOList.map((item) => item.name);
            });
        },
        onTagState(valid, invalid, duplicate) {
            if (duplicate.length || invalid.length) {
                this.isDisabled = true;
            } else {
                this.isDisabled = false;
            }
        },
        validator(tag) {
            return tag.length < 50;
        },
        saveNoteBtn() {
            if (this.$permissionIntercept(this.$route.name)) return;
            let arr1 = this.fastNoteOption;
            let arr2 = this.fastNoteOptionVOList;
            let tags = this.trans(arr1, arr2);
            let params = {
                merchantId: this.userInfo.merchantId,
                fastNoteEnable: this.fastNoteEnable,
                itemNoteEnable: this.itemNoteEnable,
                orderNoteEnable: this.orderNoteEnable,
                updateQuickTabsDTOList: tags
            };
            order_online_base_post({
                ...params
            }).then(() => {
                this.$message.success();
                this.getNotes();
            });
        },
        trans(arr1, arr2) {
            // 转化 把字符串tag 转为tag对象，并区分新增和已有的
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
                            sort: i,
                            isDelete: 0
                        });
                    }
                }
                if (!find) {
                    arr3.push({
                        tabId: '',
                        name: arr1[i],
                        merchantId: this.userInfo.merchantId,
                        type: 1,
                        sort: i,
                        isDelete: 0
                    });
                }
            }
            let del = this.ddd(arr3, arr2);
            let arr4 = del.concat(arr3);
            return arr4;
        },
        ddd(arr1, arr2) {
            // 把已有的并删除的tag 保存下来，并取isDelete 为 1
            let cc = arr2.filter((item) => {
                let arrlist = arr1.map((it) => it.name);
                return !arrlist.includes(item.name);
            });
            if (cc.length) {
                cc.map((item) => {
                    item.isDelete = 1;
                    item.tabId = item.id;
                    return item;
                });
            }
            return cc;
        }
    }
};
</script>

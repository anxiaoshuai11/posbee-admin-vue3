<template>
    <Modal v-model="visible" :title="$t('editRefundReason')" size="lg" :cancel-text="$t('cancel')" @confirm="saveReasonBtn" @cancel="visible = false">
        <validation-observer #default="{ saveReasonBtn }" ref="addForm">
            <draggable v-model="sortList" class="list-group" handle=".handle" :sort="true" @end="onEnd">
                <div class="drag-item-001" v-for="(item, rowIndex) in sortList" :key="rowIndex">
                    <validation-provider #default="{ errors }" name="reason" rules="required|max:100">
                        <div class="drag-item">
                            <feather-icon icon="ListIcon" size="32" class="cursor-pointer handle" />
                            <b-input-group class="mx-20">
                                <b-form-input id="reason" v-model="item.name" :placeholder="$t('refundReason')" />
                            </b-input-group>
                            <div class="d-flex align-items-center ml-12">
                                <PlusIcon @click="addBtn(rowIndex)"></PlusIcon>
                                <XIcon v-if="sortList.length > 1" class="ml-12" @click="deleteBtn(rowIndex, item.id)">
                                </XIcon>
                            </div>
                        </div>
                        <div>
                            <small class="text-danger ml-4">{{ errors[0] }}</small>
                        </div>
                    </validation-provider>
                </div>
            </draggable>
        </validation-observer>
    </Modal>
</template>
<script>
import { mapState } from 'vuex'
import { quick_online_post } from '@/api/modules/pay'
import draggable from 'vuedraggable'
export default {
    components: {
        draggable
    },
    data() {
        this.tableColumns = [
            { key: 'sort', label: '' },
            { key: 'name', label: this.$t('refundReason') },
            { key: 'actions', label: '' },
        ]
        return {
            visible: false,
            sortList: [
                {
                    sort: 0,
                    name: '',
                }
            ],
            deleteSortList: []
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        addBtn(rowIndex) {
            this.sortList.splice(rowIndex + 1, 0, {
                sort: this.sortList.length,
                name: ''
            })
        },
        deleteBtn(index) {
            let arr = this.sortList.splice(index, 1)
            if (arr[0].id) {
                this.deleteSortList.push(...arr)
            }
        },
        saveReasonBtn({ showSubmitLoading }) {

            this.$refs.addForm.validate().then(success => {
                if (!success) {
                    return
                }
                let arr = this.sortList.filter(item => item.name)
            
                let delVal = this.deleteSortList.map((v, i) => {
                    let obj = {
                        merchantId: this.userInfo.merchantId,
                        name: v.name,
                        sort: v.sort,
                        tabId: v.id,
                        type: 2,
                        isDelete: 1
                    }
                    return obj
                })
                this.$emit('saveBtn', arr, delVal, { showSubmitLoading })
            })
        },
        getRefund() {
            let data = {
                merchantId: this.userInfo.merchantId,
                type: 2
            }
            quick_online_post(data).then(res => {
                if (res.length !== 0) {
                    this.sortList = res
                }

            })
        },

        //
        onEnd() {
            this.sortList = this.sortList.map((item, index) => {
                item.sort = index
                return item
            })
        }


    }
}


</script>

<style lang="scss" scoped>
::v-deep .vs__dropdown-toggle {
    border-radius: 0;
}

.drag-item-001 {
    background-color: #f5f5fa;
    padding: 0 20px;
    box-sizing: border-box;
    margin-bottom: 20px;
}

.drag-item {
    height: 76px;
    padding-top: 20px;
    display: flex;
    align-items: center;
}

.tableWrp {
    width: 100%;
    height: 60vh;
    overflow-y: auto;
    overflow-x: hidden;
}
</style>
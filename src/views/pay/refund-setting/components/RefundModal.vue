<template>
    <Modal v-model="visible" title="编辑退款原因" size="lg" cancel-text="取消" @confirm="saveReasonBtn" @cancel="visible = false">
        <validation-observer #default="{ saveReasonBtn }" ref="addForm">
            <draggable v-model="sortList" group="categoryArr" animation="300" dragClass="dragClass" ghostClass="ghostClass"
                chosenClass="chosenClass" filter=".disableDrag">
                <div class="drag-item-001" v-for="(item, rowIndex) in sortList" :key="rowIndex">
                    <validation-provider #default="{ errors }" name="reason" rules="required|max:100">
                        <div class="drag-item">
                            <feather-icon icon="ListIcon" size="32" class="cursor-pointer" />
                            <b-input-group class="mx-20">
                                <b-form-input id="reason" v-model="item.name" placeholder="退款原因" />
                            </b-input-group>
                            <div class="d-flex align-items-center ml-12">
                                <PlusIcon @click="addBtn(rowIndex)"></PlusIcon>
                                <XIcon class="ml-12" @click="deleteBtn(rowIndex, item.id)"></XIcon>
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
            { key: 'name', label: '退款原因' },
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
        };
    },
    computed: {
        ...mapState('user', ['userInfo']),
    },
    methods: {
        addBtn(rowIndex) {
            this.sortList.splice(rowIndex + 1, 0, {
                sort: this.sortList.length + 1,
                name: ''
            })
        },
        deleteBtn(index) {
            this.sortList.splice(index, 1)
        },
        saveReasonBtn({ showSubmitLoading }) {

            this.$refs.addForm.validate().then(success => {
                if (!success) {
                    console.log('???');
                    return
                }
                let arr = this.sortList.filter(item => item.name)
                this.$emit('saveBtn', arr, { showSubmitLoading })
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
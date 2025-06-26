<template>
    <div>
        <Modal v-model="visible" :title="$t('editSort')" size="lg" :confirm-text="$t('confirmBtn')" @confirm="submitFun" @cancel="visible = false">
            <div class="editSortMain">
                <div class="saleLabel">{{ $t('saleClass') }}</div>
                <v-select
                    v-model="selectSort"
                    :dir="$store.state.appConfig.isRTL ? 'rtl' : 'ltr'"
                    :options="newTabList"
                    :placeholder="$t('selectScale')"
                    :clearable="false"
                    label="name"
                    value="id"
                    style="width: 100%"
                ></v-select>
            </div>
        </Modal>
        <ActionsModal ref="ActionsModal" @onSuccess="getList"></ActionsModal>
    </div>
</template>
<script>
import { sales_class_update, salesclass_list } from '@/api/modules/product';
import ActionsModal from '../sales/components/ActionsModal.vue';
import { mapState } from 'vuex';
export default {
    name: 'editSortModal',
    components: {
        ActionsModal
    },
    props: {
        tableChecked: {
            type: Array,
            default: []
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('mealList', ['mealIds'])
    },
    watch: {
        visible: {
            handler(val) {
                if (val) {
                    this.getList();
                }
            }
        },
        selectSort: {
            handler(val) {
                if (val && val.id == 'edit') {
                    this.$refs.ActionsModal.visible = true;
                }
            }
        }
    },
    data() {
        return {
            visible: false,
            selectSort: { id: '', name: this.$t('doNotSet') },
            newTabList: []
        };
    },
    methods: {
        submitFun() {
            if (this.selectSort && this.selectSort.id == 'edit') {
                this.$refs.ActionsModal.visible = true;
                return;
            }
            const data = {
                mealIdList: this.mealIds,
                saleClassId: this.selectSort?.id
            };
            sales_class_update(data).then((res) => {
                this.$message.success();
                this.visible = false;
            });
        },
        async getList() {
            salesclass_list(this.merchantDetail.merchantId).then((res) => {
                let data = res;
                data.unshift({ id: '', name: this.$t('doNotSet') });
                data.push({
                    id: 'edit',
                    name: ' + ' + this.$t('addNewSalesCategory')
                });
                this.newTabList = data;
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.editSortMain {
    width: 100%;
    padding: 30px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .saleLabel {
        text-align: left;
        margin-bottom: 10px;
        width: 100%;
    }
}
</style>

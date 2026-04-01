<template>
    <div class="w-100">
        <div class="w-100 d-flex justify-content-between">
            <SubTitle :title="$t('saleClass')"></SubTitle>
            <div>
                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" @click="addSalesFun">
                    <feather-icon icon="PlusIcon" style="color: #ffffff" />
                    <span class="ml-8">{{ $t('addNewSalesCategory') }}</span>
                </b-button>
            </div>
        </div>
        <div class="default-card pb-40 mt-1">
            <b-row class="py-20 px-40">
                <b-col>
                    <b-form-group :label="$t('saleClass')" label-for="input-default">
                        <b-row class="m-0">
                            <b-col lg="3" md="6" sm="12" class="p-0">
                                <b-form-input v-model="kewords" :placeholder="$t('enterScaleName')" />
                            </b-col>
                            <b-col lg="9" md="6" sm="12" class="pl-40">
                                <b-button v-ripple.400="'rgba(255, 255, 255, 0.15)'" variant="primary" class="px-32" @click="$bus.$emit('salesClassPage')">{{ $t('query') }}</b-button>
                                <b-button class="resetBtn cancel-btn ml-20 px-32" variant="outline-primary" @click="kewords = ''">{{ $t('reset') }}</b-button>
                            </b-col>
                        </b-row>
                    </b-form-group>
                </b-col>
            </b-row>
            <Table :kewords="kewords" @edit="editFun"></Table>
            <ActionsModal ref="ActionsModal" :salesId="salesId" @onSuccess="$bus.$emit('salesClassPage')"></ActionsModal>
        </div>
    </div>
</template>

<script>
import Table from './components/Table';
import ActionsModal from './components/ActionsModal';
import { salesclass_remove } from '@/api/modules/product';

export default {
    components: {
        Table,
        ActionsModal
    },
    data() {
        return {
            kewords: '',
            //销售分类id
            salesId: ''
        };
    },
    methods: {
        paginationFun(val) {
            this.pagination = val;
        },
        addSalesFun() {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.salesId = '';
            this.$refs.ActionsModal.visible = true;
        },
        editFun(val) {
            if (this.$permissionIntercept(this.$route.name)) return;
            this.salesId = val.id;
            this.$refs.ActionsModal.visible = true;
        }
    }
};
</script>

<style lang="scss" scoped></style>

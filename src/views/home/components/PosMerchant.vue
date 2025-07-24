<template>
    <div class="pos-merchant">
        <div class="pos-content">
            <h2>{{ $t('joinMerchantYet') }}</h2>
            <div class="color999 mt-12 mb-16">
                {{ $t('accountInPos') }}
            </div>
            <div class="pos-merchant-card mt-16" v-for="(merchant, index) in otherMerchantList" :key="index">
                <div class="pos-left">
                    <h2>{{ merchant.merchantName }}</h2>
                    <div>
                        <i class="el-icon-location-outline mr-12"></i>
                        {{ merchant.address }}
                    </div>
                    <div>
                        <i class="el-icon-phone-outline mr-12"></i>
                        {{ merchant.concatMobile }}
                    </div>
                </div>
                <div class="pos-right">
                    <b-avatar size="2.5rem" :src="merchant.headImg" variant="light-primary" class="badge-minimal" style="border: 1px solid #e6e6e6">
                        <feather-icon v-if="!merchant.headImg" icon="UserIcon" size="20" />
                    </b-avatar>
                    <div>{{ merchant.nickName }}</div>
                    <div class="color999">{{ $t('pinCode') }}: {{ merchant.pingCode }}</div>
                    <div class="color695AFF">{{ merchant.roleName }}</div>
                </div>
            </div>
            <div class="pos-footer">
                {{ $t('hasOrNoMerchant') }}
                <span class="color695AFF" @click="createMerchantFun">{{ $t('createMerchant') }}</span>
            </div>
        </div>
        <AddStores ref="addStoresModal" :defaultOrganization="defaultOrganization"></AddStores>
    </div>
</template>
<script>
import { merchant_create_tip } from '@/api/modules/merchant';
import { organization_list } from '@/api/modules/organization';
import AddStores from '@/views/apps/organization/components/AddStores';
import { mapState } from 'vuex';
export default {
    components: {
        AddStores
    },
    data() {
        return {
            defaultOrganization: {}
        };
    },
    computed: {
        ...mapState('user', ['otherMerchantList', 'merchantDetail', 'currentOrganization']),
        organizationId() {
            //如果是免密登录，currentOrganization中就不会有organizationId，只能取merchantDetail中的
            return this.currentOrganization?.organizationId || this.merchantDetail.organizationId;
        }
    },
    methods: {
        async createMerchantFun() {
            // 判断是否符合打开弹窗的条件
            const flag = await merchant_create_tip();
            if (flag) {
                const res = await organization_list();
                this.defaultOrganization = res[0];
                this.$refs.addStoresModal.visible = true;
                return;
            }
            this.$router.push({
                path: `/apps/merchant/add`,
                query: {
                    oId: this.organizationId
                }
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.pos-merchant {
    background: #fff;
    padding: 0 100px;
    width: 100%;
    .pos-content {
        width: 100%;
        padding: 50px;
        display: flex;
        flex-direction: column;
        align-items: center;
        border-top: 1px solid #ebebeb;
        .pos-merchant-card {
            display: flex;
            width: 700px;
            border: 1px solid #ebebeb;
            border-radius: 10px;
            padding: 20px;
            justify-content: space-between;
            .pos-left {
                width: 300px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
            }
            .pos-right {
                width: 200px;
                display: flex;
                background-color: #f9f7fe;
                flex-direction: column;
                align-items: center;
                justify-content: space-between;
                padding: 10px 0;
                border-radius: 10px;
            }
        }
        .pos-footer {
            margin-top: 100px;
        }
    }
}
</style>

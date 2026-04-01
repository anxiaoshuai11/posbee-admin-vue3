<template>
    <Modal v-model="visible" :title="$t('importantTitle')" size="sm" @cancel="visible = false" @confirm="submit">
        <validation-observer ref="form" #default="{ invalid }">
            <div class="box mt-8 mb-40">
                <div>{{ $t('template.changeOrganization') }}</div>
                <div class="select-box mt-20">
                    <div>{{ langReplace($t('changeOrganizationTo'), selectMerchant.merchantName) }}</div>
                    <validation-provider #default="{ errors }" :name="$t('organizationName')" rules="required">
                        <v-select
                            class="mt-10"
                            v-model="selectedOrganizationId"
                            :options="organizationList"
                            label="name"
                            value="id"
                            :reduce="(option) => option.id"
                            :placeholder="$t('selectPlease')"
                            style="width: 220px"
                        />
                        <small class="text-danger">{{ errors[0] }}</small>
                    </validation-provider>
                </div>
            </div>
        </validation-observer>
    </Modal>
</template>
<script>
import { merchant_change_organization, get_merchant_list } from '@/api/modules/merchant';
import { merchantLoginType } from '@/mixins/merchantLoginType';
export default {
    mixins: [merchantLoginType],
    props: {
        organizationList: {
            type: Array,
            default: () => {
                return [];
            }
        },
        selectMerchant: {
            type: Object,
            default: () => {
                return {};
            }
        }
    },
    data() {
        return {
            visible: false,
            selectedOrganizationId: ''
        };
    },
    computed: {},
    watch: {
        visible(newVal) {
            if (newVal) {
            }
        }
    },
    methods: {
        //确认提交
        submit({ hideModal, showSubmitLoading }) {
            this.$refs.form.validate().then((success) => {
                if (!success) {
                    return;
                }

                const params = {
                    merchantId: this.selectMerchant.merchantId,
                    organizationId: this.selectedOrganizationId
                };
                showSubmitLoading(true);
                merchant_change_organization(params)
                    .then(async () => {
                        const rawOrganizationList = await get_merchant_list();
                        const organizationList = this.filterLoginTypeOrganizations(rawOrganizationList);
                        this.$store.commit('user/UPDATE_ORGANIZATION_LIST', organizationList);
                        const org = organizationList.find((org) => org.organizationId === this.selectedOrganizationId);
                        this.$store.commit('user/UPDATE_CURRENT_ORGANIZATION', org);
                        this.$message.success();
                        this.$emit('updateList');
                        this.visible = false;
                    })
                    .catch((err) => {
                        console.log(err);
                    })
                    .finally(() => {
                        showSubmitLoading(false);
                    });
            });
        }
    }
};
</script>
<style lang="scss" scoped>
.select-box {
    display: flex;
    flex-direction: column;
    align-items: center;
}
</style>

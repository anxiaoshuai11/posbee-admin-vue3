<template>
    <!--预约就餐人数限制-->
    <div class="default-card mt-12 p-40 p-xs-28">
        <LineTitle :title="$t('reservationsLimited')"></LineTitle>
        <div class="d-md-flex align-items-center mt-2">
            <div class="color333 mr-1">{{ $t('numPeople') }}</div>
            <div class="d-flex align-items-center mt-xs-12">
                <b-form-input v-model="form.minNum" type="number" style="width: 113px" :placeholder="$t('minNumPeople')" />
                <!--至-->
                <span class="color333 mr-1 ml-1">{{ $t('to') }}</span>
                <b-form-input v-model="form.maxNum" type="number" style="width: 113px" :placeholder="$t('maxNumPeople')" />
            </div>
        </div>
        <div class="mt-2 font-small-2 color999">{{ $t('peopleRemark') }}</div>
        <b-button class="w-94 mt-4" variant="primary" @click="peopleSave">{{ $t('save') }}</b-button>
    </div>
</template>

<script>
import { set_online_people_limit } from '@/api/modules/pre';
import { mapState } from 'vuex';
export default {
    props: {
        baseSetting: {
            type: Object,
            default: () => {}
        }
    },
    data() {
        return {
            form: {
                minNum: '',
                maxNum: ''
            }
        };
    },
    computed: {
        ...mapState('user', ['userInfo'])
    },
    watch: {
        baseSetting(newVal) {
            this.form = {
                minNum: newVal.minNum,
                maxNum: newVal.maxNum
            };
        }
    },
    methods: {
        peopleSave() {
            if (this.$permissionIntercept(this.$route.name)) return;
            const { form } = this;
            if (!form.minNum && !form.maxNum) {
                return;
            }
            set_online_people_limit({
                merchantId: this.userInfo.merchantId,
                ...this.form
            }).then(() => {
                this.$message.success();
            });
        }
    }
};
</script>

<style></style>

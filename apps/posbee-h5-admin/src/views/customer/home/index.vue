<template>
    <section>
        <HomeMenu :title="$t('customer')" :options="menuOptions" @clickItem="clickItemFun">
            <div class="chainTips" v-if="showChainTips">{{ $t('chainTips') }}</div>
        </HomeMenu>
    </section>
</template>

<script>
import { customerOption } from './option';
import { mapState } from 'vuex';

export default {
    components: {},
    computed: {
        ...mapState('user', ['currentOrganization']),
        showChainTips() {
            return this.currentOrganization?.merchantList?.length >= 2;
        }
    },
    data() {
        return {
            menuOptions: [...customerOption]
        };
    },
    methods: {
        clickItemFun(item) {
            if (item.name) {
                this.$router.push({
                    ...item
                });
            } else if (item.popupRef) {
                this.$refs[item.popupRef].visible = true;
            }
        }
    }
};
</script>

<style scoped>
.chainTips {
    padding: 6px 0 10px 20px;
    color: #695aff;
    font-size: 14px;
    font-weight: 400;
}
</style>

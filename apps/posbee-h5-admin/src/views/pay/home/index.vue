<template>
    <section>
        <HomeMenu :title="$t('pay')" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
    </section>
</template>

<script>
import { payOption } from './option';

export default {
    components: {},
    data() {
        return {
            menuOptions: [...payOption]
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

<style></style>

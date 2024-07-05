<template>
    <section>
        <HomeMenu :title="$t('customer')" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
    </section>
</template>

<script>
import { customerOption } from './option';

export default {
    components: {},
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

<style></style>

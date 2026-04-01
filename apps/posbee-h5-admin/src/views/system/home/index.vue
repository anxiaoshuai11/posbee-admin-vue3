<template>
    <section>
        <HomeMenu :title="$t('system')" :options="menuOptions" @clickItem="clickItemFun"></HomeMenu>
        <!--多语言导入-->
        <ImportPopup ref="ImportPopup"></ImportPopup>
    </section>
</template>

<script>
import { systemOption } from './option';
import ImportPopup from '../components/ImportPopup';

export default {
    components: {
        ImportPopup
    },
    data() {
        return {
            menuOptions: [...systemOption]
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

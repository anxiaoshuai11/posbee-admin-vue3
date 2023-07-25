<template>
    <div>
        <SubTitle :title="$t('salesChart')"></SubTitle>
        <MaskMenu :options="menuOptions" />

    </div>
</template>

<script>
import {statementOption} from '../../option'
export default {
    data() {
        return {
            menuOptions: [...statementOption],
        }
    },
}
</script>

<style scoped lang="scss">

</style>

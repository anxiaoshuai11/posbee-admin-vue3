<template>
    <div class="cardList">
        <div
            v-for="(item, index) in menus"
            :key="index"
            @click="goRouter(item)"
        >
            <div class="cardItem cursor-pointer">
                <img :src="require(`/src/assets/image/menus-card/${item.icon}.svg`)">
                <span class="cardText">{{ $t(`${item.label}`) }}</span>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        menus: {
            type: Array,
            default: () => []
        },
    },
    data() {
        return {
            isClick: false
        }
    },
    methods: {
        goRouter(obj) {
            if (obj.name) {
                this.$router.push({
                    ...obj,
                })
            } else if (obj.popupRef) {
                this.$refs[obj.popupRef].visible = true
            }
        }
    },
}
</script>

<style scoped lang="scss">
.cardList {
    display: flex;
    width: 100%;
    flex-direction: row;
    flex-wrap: wrap;
    flex-grow: 3;
    align-items: self-start;
    justify-content: start;

    .cardItem {
        margin-right: 12px;
        width: 176px;
        height: 126px;
        background-color: white;
        display: flex;
        padding: 28px 32px;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        border-radius: 4px;
        margin-bottom: 20px;
    }

    .cardText {
        font-size: 18px;
        font-style: normal;
        line-height: 21.06px;
        text-align: center;
    }

    .cardItem:nth-child(3n) {
        margin-right: 0;
    }
}
</style>

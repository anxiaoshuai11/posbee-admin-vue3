<template>
    <div
            :class="{'open': visible}"
            @mouseenter="collapseOpen"
            @mouseleave="collapseClose"
    >
        <div
                :class="{'collapsed': !visible}"
                :aria-expanded="visible ? 'true' : 'false'"
                :aria-controls="collapseItemID"
                role="tab"
                @click="updateVisible(!visible)"
        >
            <slot name="header"></slot>
        </div>
        <b-collapse
                :id="collapseItemID"
                v-model="visible"
                :accordion="accordion"
                role="tabpanel"
        >
            <slot/>
        </b-collapse>
    </div>
</template>

<script>
    import {v4 as uuidv4} from 'uuid'

    export default {
        props: {
            isVisible: {
                type: Boolean,
                default: false,
            }
        },
        data() {
            return {
                visible: false,
                collapseItemID: '',
                openOnHover: this.$parent.hover,
            }
        },
        computed: {
            accordion() {
                return this.$parent.accordion ? `accordion-${this.$parent.collapseID}` : null
            },
        },
        watch: {
            isVisible: {
                handler(newVal) {
                    this.visible = newVal
                },
                immediate: true
            },
            visible(newVal) {
                this.$emit('update:isVisible', newVal)
            }
        },
        created() {
            this.collapseItemID = uuidv4()
        },
        methods: {
            updateVisible(val = true) {
                this.visible = val
                this.$emit('visible', val)
            },
            collapseOpen() {
                if (this.openOnHover) this.updateVisible(true)
            },
            collapseClose() {
                if (this.openOnHover) this.updateVisible(false)
            },
        },
    }
</script>

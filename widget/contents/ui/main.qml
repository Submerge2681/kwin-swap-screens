import QtQuick
import QtQuick.Layouts
import org.kde.kirigami as Kirigami
import org.kde.plasma.core as PlasmaCore
import org.kde.plasma.plasmoid
import org.kde.plasma.workspace.dbus as DBus

// Panel button that triggers the "swapScreens" shortcut of the swapscreens KWin script.
PlasmoidItem {
    id: root

    preferredRepresentation: fullRepresentation
    toolTipMainText: "Swap screens"
    toolTipSubText: "Swap all windows between the two monitors"
    Plasmoid.icon: "document-swap"

    function swap() {
        DBus.SessionBus.asyncCall({
            service: "org.kde.kglobalaccel",
            path: "/component/kwin",
            iface: "org.kde.kglobalaccel.Component",
            member: "invokeShortcut",
            arguments: [new DBus.string("swapScreens")]
        });
    }

    Plasmoid.onActivated: swap()

    fullRepresentation: MouseArea {
        readonly property bool vertical: Plasmoid.formFactor === PlasmaCore.Types.Vertical
        Layout.minimumWidth: vertical ? 0 : height
        Layout.maximumWidth: vertical ? Infinity : height
        Layout.minimumHeight: vertical ? width : 0
        Layout.maximumHeight: vertical ? width : Infinity
        hoverEnabled: true
        Accessible.role: Accessible.Button
        Accessible.name: root.toolTipMainText
        onClicked: root.swap()

        Kirigami.Icon {
            anchors.centerIn: parent
            width: Math.min(parent.width, parent.height, Kirigami.Units.iconSizes.medium)
            height: width
            source: Qt.resolvedUrl("../icons/swap-screens.svg")
            isMask: true
            color: Kirigami.Theme.textColor
            active: parent.containsMouse
        }
    }
}

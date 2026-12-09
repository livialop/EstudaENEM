class ErroDominio(Exception):
    pass


class EmailJaCadastrado(ErroDominio):
    pass


class CredenciaisInvalidas(ErroDominio):
    pass


class UsuarioNaoAutenticado(ErroDominio):
    pass


class PermissaoNegada(ErroDominio):
    pass


class UsuarioNaoEncontrado(ErroDominio):
    pass


class ProvaNaoEncontrada(ErroDominio):
    pass


class SessaoSimuladoConflitante(ErroDominio):
    pass


class QuestoesSimuladoNaoEncontradas(ErroDominio):
    pass


class RespostasDuplicadas(ErroDominio):
    pass


class RespostasSimuladoInvalidas(ErroDominio):
    pass
